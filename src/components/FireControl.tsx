import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { AmmoCode, Mission } from '../content/missions'
import { AMMO_BY_CODE, AMMO_TYPES } from '../content/missions'
import { observationTelegram } from '../content/files'
import type { TacticalMapData } from '../content/map'
import { cellCenter, cellCodeFromPoint, type Point } from '../game/geometry'
import { audio } from '../game/audio'
import { isIqiyiEnvironment } from '../game/iqiyi'
import { MAX_PLOT_SKIP_CHARGES } from '../game/save'
import { useGameSave } from '../game/SaveContext'
import { useRewardedAd } from '../game/useRewardedAd'
import {
  computePlotIntersections,
  missionPlots,
  plotKey,
  type Plot,
  type PlotMap,
  type PlotPost,
  type PlotTool,
} from '../game/plotting'
import { PaperReadOverlay } from './PaperView'
import { TacticalMap } from './TacticalMap'

const MemoTacticalMap = memo(TacticalMap)
const ALLOWED_AB: PlotPost[] = ['A', 'B']
const ALLOWED_C: PlotPost[] = ['C']
const EMPTY_POINTS: Point[] = []

interface FireControlProps {
  mission: Mission
  mapData?: TacticalMapData
  allowMiss?: boolean
  coachName?: string
  showCoach?: boolean
  reconMode?: boolean
  skipAdFree?: boolean
  autoSelectAmmo?: boolean
  initialAmmo?: AmmoCode
  onAmmoChange?: (ammo: AmmoCode) => void
  initialPlots?: PlotMap
  candidatePoints?: Point[]
  reusePlots?: boolean
  onFire?: (cell?: string) => void
  onReport?: (plots: PlotMap) => void
  onPlotsChange?: (plots: PlotMap, points: Point[]) => void
  onTimeout?: () => void
  onIntercept?: () => void
  onExitToTitle?: () => void
  interceptDone?: boolean
  underAttack?: boolean
}

interface HoldButtonProps {
  disabled: boolean
  label: string
  onComplete: () => void
}

function HoldButton({ disabled, label, onComplete }: HoldButtonProps) {
  const [progress, setProgress] = useState(0)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)
  const activeRef = useRef(false)

  const stop = () => {
    if (!activeRef.current) return
    activeRef.current = false
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    setProgress(0)
  }

  const begin = () => {
    if (disabled || activeRef.current) return
    activeRef.current = true
    startRef.current = performance.now()
    audio.synthClick()
    const step = (now: number) => {
      const value = Math.min(1, (now - startRef.current) / 1100)
      setProgress(value)
      if (value >= 1) {
        activeRef.current = false
        rafRef.current = null
        setProgress(0)
        onComplete()
        return
      }
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
  }

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    },
    [],
  )

  const radius = 46
  const circumference = 2 * Math.PI * radius

  return (
    <button
      type="button"
      className={`hold-button ${disabled ? 'is-disabled' : ''} ${progress > 0 ? 'is-holding' : ''}`}
      disabled={disabled}
      onPointerDown={(event) => {
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        begin()
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onContextMenu={(event) => event.preventDefault()}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} className="hold-track" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="hold-progress"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
        />
      </svg>
      <span className="hold-label">{progress > 0 ? '提交中……' : label}</span>
    </button>
  )
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const NUMBERS = ['1', '2', '3', '4', '5', '6']

export function FireControl({
  mission,
  mapData,
  allowMiss = false,
  coachName = '卡洛斯',
  showCoach = false,
  reconMode = false,
  skipAdFree = false,
  autoSelectAmmo = false,
  initialAmmo,
  onAmmoChange,
  initialPlots,
  candidatePoints,
  reusePlots = false,
  onFire,
  onReport,
  onPlotsChange,
  onTimeout,
  onIntercept,
  onExitToTitle,
  interceptDone = false,
  underAttack = false,
}: FireControlProps) {
  const { save, setPlotSkipCharges } = useGameSave()
  const adEnabled = isIqiyiEnvironment()
  const ad = useRewardedAd()
  const plotSkipCharges = save.meta.plotSkipCharges
  const skipChargesVisible = adEnabled && !skipAdFree
  const [plots, setPlots] = useState<PlotMap>(
    () => initialPlots ?? (reusePlots ? missionPlots(mission) : {}),
  )
  const [tool, setTool] = useState<PlotTool | null>(null)
  const [selectedPost, setSelectedPost] = useState<PlotPost | null>(null)
  const [selectedPlot, setSelectedPlot] = useState<{ post: PlotPost; kind: PlotTool } | null>(null)
  const [fineTuneOpen, setFineTuneOpen] = useState(true)
  const [telegramOpen, setTelegramOpen] = useState(false)
  const [telegramRead, setTelegramRead] = useState(reusePlots)
  const [typed, setTyped] = useState('')
  const [errors, setErrors] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [coachLine, setCoachLine] = useState('先打开观察哨电文。')
  const [noticeLine, setNoticeLine] = useState('')
  const [mobileGuideOpen, setMobileGuideOpen] = useState(false)
  const [paused, setPaused] = useState(false)
  const [prefire, setPrefire] = useState(false)
  const [firing, setFiring] = useState(false)
  const startingAmmo: AmmoCode = autoSelectAmmo
    ? (mission.defaultAmmo ?? mission.ammo)
    : (initialAmmo ?? 'HE')
  const [selectedAmmo, setSelectedAmmo] = useState<AmmoCode | null>(startingAmmo)
  const [shotAmmo, setShotAmmo] = useState<AmmoCode | null>(null)
  const [shotIndex, setShotIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState<number | null>(mission.timeLimitSeconds ?? null)
  const timeoutHandledRef = useRef(false)
  const onTimeoutRef = useRef(onTimeout)
  onTimeoutRef.current = onTimeout
  const [countdown, setCountdown] = useState<number | null>(null)
  const [confirmed, setConfirmed] = useState<'hit' | 'miss' | 'ineffective' | null>(null)
  const [radioOpen, setRadioOpen] = useState(false)
  const [firedCell, setFiredCell] = useState<string | null>(null)
  const [shotMiss, setShotMiss] = useState(false)
  const [missStreak, setMissStreak] = useState(0)
  const [badEndingKind, setBadEndingKind] = useState<'misses' | 'ammo' | null>(null)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    const previous = audio.setBgmLevel(0.14)
    return () => {
      audio.setBgmLevel(previous)
    }
  }, [])
  const [impactCell, setImpactCell] = useState<string | null>(null)
  const [reconRevealed, setReconRevealed] = useState(false)
  const sidePanelRef = useRef<HTMLElement>(null)

  const telegramDoc = useMemo(() => observationTelegram(mission), [mission])
  const directCoordinate = mission.directCoordinate
  const verification = mission.verificationObservation
  const verificationMode = Boolean(verification)
  const requiredPlotCount = verificationMode ? 1 : 2
  const allowedPosts = verificationMode ? ALLOWED_C : ALLOWED_AB
  useEffect(() => {
    if (allowedPosts.length === 1 && selectedPost === null) {
      setSelectedPost(allowedPosts[0])
    }
  }, [allowedPosts, selectedPost])
  const plottedCount = Object.keys(plots).length
  const hasVerificationPlot =
    !verificationMode ||
    Object.values(plots).some((plot) => plot.post === 'C' && plot.kind === 'distance')
  const plotIntersections = useMemo(() => computePlotIntersections(plots), [plots])
  const reconReady = plotIntersections.length === 2
  const candidateMarkers = useMemo(
    () =>
      candidatePoints ??
      (mission.candidateCells ?? [])
        .map((cell) => cellCenter(cell))
        .filter((point): point is Point => point !== null),
    [candidatePoints, mission.candidateCells],
  )
  const mapCandidatePoints = useMemo(
    () => (verificationMode ? candidateMarkers : EMPTY_POINTS),
    [candidateMarkers, verificationMode],
  )
  const sequence = mission.shots ?? []
  const sequenced = sequence.length > 0
  const currentShot = sequenced ? sequence[shotIndex] : undefined
  const targetForShot = mission.shotTargets?.[shotIndex] ?? mission.targetCell
  const targetReadout = mission.acceptedCells?.length
    ? mission.acceptedCells.join(' / ')
    : targetForShot
  const requiredAmmo = currentShot?.requiredAmmo ?? mission.requiredAmmo
  const busy =
    paused || prefire || firing || countdown !== null || radioOpen || badEndingKind !== null
  const drawingEnabled =
    telegramRead && !busy && !directCoordinate && !(reconMode && reconRevealed)
  const notify = (text: string) => {
    setNoticeLine(text)
    if (showCoach) setCoachLine(text)
  }
  const currentStep = !telegramRead
    ? 0
    : plottedCount === 0
      ? 1
      : plottedCount === 1
        ? 2
        : typed.length < 2
          ? 3
          : 4

  useEffect(() => {
    if (!interceptDone) return
    setPaused(false)
    setCoachLine('确认无误。开火。')
  }, [interceptDone])

  useEffect(() => {
    if (!mission.timeLimitSeconds || timeLeft === null) return
    if (timeLeft <= 0) {
      if (timeoutHandledRef.current) return
      timeoutHandledRef.current = true
      onTimeoutRef.current?.()
      return
    }
    const timer = window.setTimeout(() => setTimeLeft((value) => (value === null ? null : value - 1)), 1000)
    return () => window.clearTimeout(timer)
  }, [mission.timeLimitSeconds, timeLeft])

  useEffect(() => {
    if (countdown === null) return
    if (countdown <= 0) {
      setCountdown(null)
      if (shotMiss) {
        setConfirmed('miss')
        setRadioOpen(true)
        return
      }
      if (shotAmmo && requiredAmmo && shotAmmo !== requiredAmmo) {
        if (mission.wrongAmmoBadEnding && !sequenced) {
          setBadEndingKind('ammo')
          return
        }
        setConfirmed('ineffective')
        setRadioOpen(true)
        return
      }
      setConfirmed('hit')
      setRadioOpen(true)
      return
    }
    const timer = window.setTimeout(() => setCountdown(countdown - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [countdown])

  const resetShot = (keepTarget = false) => {
    setCountdown(null)
    setConfirmed(null)
    setFiredCell(null)
    setShotMiss(false)
    setShotAmmo(null)
    setImpactCell(null)
    setFiring(false)
    setPrefire(false)
    if (!keepTarget) setTyped('')
    setMobileGuideOpen(false)
  }

  const finishMission = () => {
    setRadioOpen(false)
    if (confirmed === 'ineffective') {
      resetShot(sequenced)
      notify(currentShot?.wrongAmmoLine ?? mission.wrongAmmoLine ?? '未有效杀伤。请检查弹种。')
      return
    }
    if (confirmed === 'miss') {
      if (sequenced) {
        if (currentShot?.forcedMiss) {
          const next = shotIndex + 1
          if (next >= sequence.length) {
            onFire?.(firedCell ?? targetForShot)
          } else {
            setShotIndex(next)
            resetShot(!mission.shotTargets)
          }
          return
        }
        resetShot(true)
        notify('未命中。重新瞄准。')
        return
      }
      const next = missStreak + 1
      setMissStreak(next)
      if (next >= 3) {
        setBadEndingKind('misses')
        return
      }
      resetShot()
      notify(`未命中 ${next}/3。重新瞄准。`)
      return
    }
    if (sequenced) {
      const next = shotIndex + 1
      if (next >= sequence.length) {
        onFire?.(firedCell ?? targetForShot)
        return
      }
      setShotIndex(next)
      resetShot(!mission.shotTargets)
      return
    }
    onFire?.(firedCell ?? targetForShot)
  }

  const rewindBeforeFire = () => {
    if (badEndingKind === 'misses') setMissStreak(2)
    setBadEndingKind(null)
    resetShot()
    setSelectedAmmo(startingAmmo)
    notify(
      badEndingKind === 'ammo'
        ? '回到开火之前。先选择正确弹种。'
        : '回到开火之前。重新瞄准。',
    )
  }

  const handleRewindBeforeFire = () => {
    if (ad.pending) return
    if (!adEnabled) {
      rewindBeforeFire()
      return
    }
    void ad.request(rewindBeforeFire)
  }

  const openTelegram = () => {
    if (busy) return
    setTelegramOpen(true)
    audio.playSfx('papers', { volume: 0.5, duration: 0.9 })
  }

  const closeTelegram = () => {
    setTelegramOpen(false)
    setNoticeLine('')
    if (!telegramRead) {
      setTelegramRead(true)
      if (directCoordinate) {
        setCoachLine(`电文给出固定目标 ${directCoordinate}。选择弹种，输入方格编号。`)
      } else if (verification) {
        setTool(verification.kind)
        setSelectedPost('C')
        setCoachLine('C 哨补充观测。用距离圆排除错误候选点。')
      } else {
        setTool('bearing')
        setSelectedPost(null)
        setCoachLine('电文读完了。选方位线或距离圆，再选 A / B 哨位，拖出观测。')
      }
    }
  }

  const selectAmmo = (code: AmmoCode) => {
    if (busy) return
    const available = (mission.ammoOptions ?? [mission.ammo]).includes(code)
    if (!available) return
    setSelectedAmmo(code)
    onAmmoChange?.(code)
    setNoticeLine('')
    setCoachLine(`弹种已选：${AMMO_BY_CODE[code].code} / ${AMMO_BY_CODE[code].name}。`)
    audio.synthClick()
  }

  const selectTool = (next: PlotTool) => {
    if (!telegramRead) {
      notify('先打开观察哨电文。')
      return
    }
    if (verificationMode && next !== verification?.kind) return
    if (busy) return
    setTool(next)
    setSelectedPlot(null)
    setNoticeLine('')
    setCoachLine(
      next === 'bearing'
        ? '方位线已选。选择 A / B 哨位，拖出报告上的角度。'
        : '距离圆已选。选择 A / B 哨位，拖出报告上的距离。',
    )
  }

  const selectPost = (post: PlotPost) => {
    if (busy || !allowedPosts.includes(post)) return
    setSelectedPost(post)
    setNoticeLine('')
    setCoachLine(`已选择 ${post} 哨位。在地图上拖出${tool === 'distance' ? '距离圆' : '方位线'}。`)
  }

  const adjustSelected = (delta: number) => {
    if (!selectedPlot || busy) return
    const key = plotKey(selectedPlot.post, selectedPlot.kind)
    const entry = plots[key]
    if (!entry) return
    const nextValue =
      entry.kind === 'bearing'
        ? Math.round((entry.value + delta + 360) % 360) % 360
        : Math.min(9.5, Math.max(0.2, Math.round((entry.value + delta * 0.1) * 10) / 10))
    const next: PlotMap = {
      ...plots,
      [key]: { ...entry, value: nextValue },
    }
    setPlots(next)
    onPlotsChange?.(next, computePlotIntersections(next))
    setTyped('')
    setErrors(0)
    setReconRevealed(false)
    setNoticeLine('')
    setCoachLine(
      entry.kind === 'bearing'
        ? `${entry.post} 哨方位微调至 ${nextValue}°。`
        : `${entry.post} 哨距离微调至 ${nextValue.toFixed(1)} km。`,
    )
  }

  const handlePlot = useCallback(
    (post: PlotPost, plot: Plot) => {
      if (busy) return
      const next: PlotMap = {
        ...plots,
        [plotKey(post, plot.kind)]: { post, ...plot },
      }
      setPlots(next)
      onPlotsChange?.(next, computePlotIntersections(next))
      setSelectedPlot({ post, kind: plot.kind })
      setTyped('')
      setErrors(0)
      setShowHint(false)
      setImpactCell(null)
      setNoticeLine('')
      setReconRevealed(false)

      if (verificationMode) {
        setCoachLine('C 哨距离已落图。对照候选点，判断哪一个落在距离圆上。')
        return
      }

      const nextIntersections = computePlotIntersections(next)
      if (Object.keys(next).length < requiredPlotCount) {
        setCoachLine(`${post} 哨的${plot.kind === 'bearing' ? '方位线' : '距离圆'}已落图。再画另一条观测。`)
        return
      }
      if (nextIntersections.length !== 2) {
        return
      }
      setCoachLine('两条观测都落图了。自己读出交点在哪一格，输入右侧。')
      if (mission.id === 'training1' && window.matchMedia('(max-width: 950px)').matches) {
        setMobileGuideOpen(true)
      }
    },
    [busy, mission.id, onPlotsChange, plots, requiredPlotCount, verificationMode],
  )

  const reviewPlots = () => {
    if (!reconReady) {
      setReconRevealed(false)
      return
    }
    const expected = [...(mission.candidateCells ?? [])].sort()
    const actual = plotIntersections
      .map((point) => cellCodeFromPoint(point) ?? '')
      .sort()
    if (expected.length > 0 && actual.join('|') !== expected.join('|')) {
      setReconRevealed(false)
      return
    }
    setReconRevealed(true)
  }

  const autoReview = () => {
    if (!reconMode || busy) return
    setPlots(missionPlots(mission))
    setTool(null)
    setTyped('')
    setNoticeLine('')
    setReconRevealed(true)
    setCoachLine('已按观察哨数据自动装订并复核。')
  }

  const clearPlots = () => {
    if (busy) return
    setPlots({})
    onPlotsChange?.({}, [])
    setSelectedPlot(null)
    setTyped('')
    setErrors(0)
    setShowHint(false)
    setImpactCell(null)
    setMobileGuideOpen(false)
    setReconRevealed(false)
    setNoticeLine('')
    setCoachLine(verificationMode ? '标绘已清除。重新从 C 哨画距离圆。' : '标绘已清除。重新从 A / B 哨位开始。')
  }

  const skipPlotting = () => {
    if (busy) return
    setPlots(missionPlots(mission))
    setTelegramRead(true)
    setTyped(targetForShot)
    setErrors(0)
    setShowHint(false)
    setImpactCell(null)
    setMobileGuideOpen(false)
    setReconRevealed(false)
    setNoticeLine('')
    setCoachLine('标绘已自动装订。检查方格，长按提交复核。')
  }

  const handleSkipPlotting = () => {
    if (busy || ad.pending) return
    if (!skipChargesVisible) {
      skipPlotting()
      return
    }
    const charges = plotSkipCharges
    if (charges > 0) {
      skipPlotting()
      void setPlotSkipCharges(charges - 1)
      return
    }
    void ad.request(async () => {
      skipPlotting()
      await setPlotSkipCharges(MAX_PLOT_SKIP_CHARGES)
    })
  }

  const scrollToInput = () => {
    setMobileGuideOpen(false)
    sidePanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const pressLetter = (letter: string) => {
    if (busy) return
    if (typed.length >= 2) return
    setMobileGuideOpen(false)
    setNoticeLine('')
    setTyped(letter)
    audio.synthClick()
  }

  const pressNumber = (number: string) => {
    if (busy) return
    if (typed.length === 0) {
      notify('先输入方格字母，再输入数字。')
      return
    }
    if (typed.length === 1) {
      setNoticeLine('')
      setTyped(typed + number)
      audio.synthClick()
    }
  }

  const backspace = () => {
    if (busy) return
    setTyped((value) => value.slice(0, -1))
  }

  const clearInput = () => {
    if (busy) return
    setTyped('')
  }

  const startFire = (
    cell: string = targetForShot,
    miss = false,
    ammo: AmmoCode | null = selectedAmmo,
  ) => {
    setFiredCell(cell)
    setShotMiss(miss)
    setShotAmmo(ammo)
    if (mission.postFireLine) {
      setPrefire(true)
      window.setTimeout(() => {
        setPrefire(false)
        setFiring(true)
        setFlash(true)
        setImpactCell(cell)
        audio.fireSequence()
        window.setTimeout(() => setFlash(false), 220)
        window.setTimeout(() => {
          setFiring(false)
          setCountdown(3)
        }, 1900)
      }, 2400)
      return
    }
    setFiring(true)
    setFlash(true)
    setImpactCell(cell)
    audio.fireSequence()
    window.setTimeout(() => setFlash(false), 220)
    window.setTimeout(() => {
      setFiring(false)
      setCountdown(3)
    }, 1900)
  }

  const submit = () => {
    if (busy) return
    if (!directCoordinate && verificationMode && !hasVerificationPlot) {
      notify('先完成 C 哨距离观测。')
      return
    }
    if (!directCoordinate && !verificationMode && plottedCount < requiredPlotCount) {
      notify('先把两条观测都画到图上，再输入方格。')
      return
    }
    if (typed.length !== 2) {
      notify('方格编号由字母和数字组成，例如 E4。')
      return
    }
    if (!selectedAmmo) {
      notify('先选择弹种，再提交。')
      return
    }
    const isMiss = !(mission.acceptedCells ?? [targetForShot]).includes(typed)
    if (isMiss && !allowMiss) {
      const nextErrors = errors + 1
      setErrors(nextErrors)
      setShowHint(nextErrors >= 2)
      setTyped('')
      notify(nextErrors >= 2 ? mission.hintLine : mission.wrongLine)
      audio.synthError()
      return
    }
    if (!isMiss && mission.interceptFirstSubmit && !interceptDone) {
      setPaused(true)
      notify('卡洛斯按住了复核确认按钮。')
      onIntercept?.()
      return
    }
    startFire(typed, isMiss || currentShot?.forcedMiss === true, selectedAmmo)
  }

  const canSubmit =
    !reconMode &&
    telegramRead &&
    (directCoordinate
      ? true
      : verificationMode
        ? hasVerificationPlot
        : plottedCount >= requiredPlotCount) &&
    typed.length === 2 &&
    selectedAmmo !== null &&
    !busy
  const ammo = selectedAmmo ? AMMO_BY_CODE[selectedAmmo] : null
  const selectedEntry = selectedPlot
    ? plots[plotKey(selectedPlot.post, selectedPlot.kind)] ?? null
    : null

  const renderFineTune = (placement: 'desktop' | 'mobile') => (
    <div className={`fire-fine-tune fire-fine-tune-${placement}`}>
      <div className="fire-fine-tune-head">
        <span className="fire-side-label">当前观测</span>
        <button
          type="button"
          className={`fine-tune-toggle ${fineTuneOpen ? 'is-on' : ''}`}
          aria-pressed={fineTuneOpen}
          onClick={() => setFineTuneOpen((open) => !open)}
        >
          微调 {fineTuneOpen ? '开' : '关'}
        </button>
      </div>
      {fineTuneOpen ? (
        selectedEntry ? (
          <div className="fine-tune-row">
            <strong>
              {selectedEntry.post} 哨 ·{' '}
              {selectedEntry.kind === 'bearing'
                ? `方位 ${selectedEntry.value}°`
                : `距离 ${selectedEntry.value.toFixed(1)} km`}
            </strong>
            <button
              type="button"
              className="fine-step"
              aria-label="减小"
              disabled={busy}
              onClick={() => adjustSelected(-1)}
            >
              −
            </button>
            <button
              type="button"
              className="fine-step"
              aria-label="增大"
              disabled={busy}
              onClick={() => adjustSelected(1)}
            >
              +
            </button>
          </div>
        ) : (
          <span className="fine-tune-empty">拖出一条观测后可微调</span>
        )
      ) : null}
    </div>
  )

  return (
    <section
      className={`fire-control scene-root ${firing ? 'is-firing' : ''} ${busy ? 'is-busy' : ''} ${
        underAttack ? 'is-under-attack' : ''
      }`}
    >
      <div className="fire-metal" aria-hidden="true" />
      <header className="fire-header">
        <div className="fire-header-left">
          <div className="fire-kicker">IRON NEST / FIRE CONTROL</div>
          <h1 className="fire-title">火控系统</h1>
        </div>
        <div className="fire-header-mission">
          <span>{mission.title}</span>
          <strong>{mission.orderCode}</strong>
        </div>
        {mission.timeLimitSeconds ? (
          <div
            className={`fire-timer ${timeLeft !== null && timeLeft <= 15 ? 'is-danger' : ''} ${
              timeLeft !== null && timeLeft <= 10 ? 'is-critical' : ''
            }`}
            role="timer"
            aria-live="polite"
          >
            <div className="fire-timer-heading">
              <span>压制倒计时</span>
              <strong>{timeLeft ?? 0}s</strong>
            </div>
            <div className="fire-timer-track">
              <span
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(100, ((timeLeft ?? 0) / mission.timeLimitSeconds) * 100),
                  )}%`,
                }}
              />
            </div>
          </div>
        ) : null}
        <div className="fire-header-ammo">
          <span>当前弹种</span>
          <strong>{ammo ? `${ammo.code} / ${ammo.name}` : '未选择'}</strong>
        </div>
      </header>

      <main className="fire-layout">
        <aside className="fire-report-panel">
          <div className="fire-report-block">
            <div className="fire-side-label">任务目标</div>
            <strong>{mission.targetDisplay}</strong>
            <span>
              {mission.orderCode} · 当前坐标 {telegramRead ? targetReadout : '—'}
            </span>
          </div>

          <button
            type="button"
            className={`telegram-button ${telegramRead ? 'is-read' : 'is-unread'}`}
            onClick={openTelegram}
            disabled={busy}
          >
            <span className="telegram-button-kicker">OBSERVATION / 前沿观察哨</span>
            <strong>观察哨电文</strong>
            <span className="telegram-button-state">
              {telegramRead ? '已读 · 点击重读' : '未读 · 点击查看'}
            </span>
          </button>

          {directCoordinate ? (
            <div className="fire-direct-coordinate">
              <div className="fire-side-label">观察哨报读</div>
              <strong>{telegramRead ? targetForShot : '读取电文后显示'}</strong>
              <span>
                {mission.shotTargets?.length
                  ? '按清单逐格输入，当前目标已高亮'
                  : '直接输入方格编号即可'}
              </span>
            </div>
          ) : (
            <div className="fire-tools">
              <div className="fire-side-label">标绘工具</div>
              <div className="tool-grid">
                {!verificationMode ? (
                  <button
                    type="button"
                    className={`tool-button ${tool === 'bearing' ? 'is-active' : ''}`}
                    onClick={() => selectTool('bearing')}
                    disabled={!telegramRead || busy}
                  >
                    方位线
                    <span>从哨位拖出角度</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  className={`tool-button ${tool === 'distance' ? 'is-active' : ''}`}
                  onClick={() => selectTool('distance')}
                  disabled={!telegramRead || busy}
                >
                  {verificationMode ? 'C 哨距离' : '距离圆'}
                  <span>从哨位拖出半径</span>
                </button>
              </div>
              <div className="post-picker">
                <div className="fire-side-label">观测哨位</div>
                <div className="post-choice-row">
                  {allowedPosts.map((post) => (
                    <button
                      key={post}
                      type="button"
                      className={`post-choice ${selectedPost === post ? 'is-active' : ''}`}
                      aria-pressed={selectedPost === post}
                      onClick={() => selectPost(post)}
                      disabled={!telegramRead || busy}
                    >
                      {post}
                    </button>
                  ))}
                </div>
              </div>
              {renderFineTune('desktop')}
              <button type="button" className="text-btn" onClick={clearPlots} disabled={busy || plottedCount === 0}>
                清除标绘
              </button>
            </div>
          )}

          {mission.training ? (
            <div className="coach-steps">
              {mission.coach.map((step, index) => (
                <div
                  key={step}
                  className={`coach-step ${index === currentStep ? 'is-active' : ''} ${index < currentStep ? 'is-done' : ''}`}
                >
                  <span>{index + 1}</span>
                  {step}
                </div>
              ))}
            </div>
          ) : null}

          {!directCoordinate && !verificationMode ? (
            <button
              type="button"
              className="skip-plot"
              onClick={handleSkipPlotting}
              disabled={busy || ad.pending}
            >
              {skipChargesVisible ? `跳过标绘（${plotSkipCharges}）` : '跳过标绘'}
              <span>
                {ad.pending
                  ? '广告播放中……'
                  : skipChargesVisible && plotSkipCharges === 0
                    ? '看广告恢复次数'
                    : '自动画线并填入方格'}
              </span>
            </button>
          ) : null}

          {skipChargesVisible && ad.message ? (
            <div className="fire-notice" role="status">
              {ad.message}
            </div>
          ) : null}

          {directCoordinate && (mission.shotTargets?.length ?? 0) > 3 && telegramRead ? (
            <div className="fire-target-list">
              <div className="fire-side-label">总攻目标</div>
              <div className="fire-target-items">
                {mission.shotTargets?.map((cell, index) => (
                  <span
                    key={cell}
                    className={`fire-target-item ${index < shotIndex ? 'is-done' : ''} ${index === shotIndex ? 'is-current' : ''}`}
                  >
                    {cell}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </aside>

        <div className="fire-map-panel">
          {!directCoordinate ? renderFineTune('mobile') : null}
          <MemoTacticalMap
            mission={mission}
            plots={plots}
            tool={tool}
            drawingEnabled={drawingEnabled}
            hint={showHint}
            impactCell={impactCell}
            mapData={mapData}
            showIntersections={reconMode && reconRevealed}
            candidatePoints={mapCandidatePoints}
            allowedPosts={allowedPosts}
            selectedPost={selectedPost}
            onPlot={handlePlot}
            onCoach={setCoachLine}
          />
          {showCoach ? (
            <div className={`fire-coach ${showHint ? 'is-hint' : ''}`}>
              <span className="fire-coach-label">{coachName}</span>
              <span>{coachLine || mission.firePrompt}</span>
            </div>
          ) : noticeLine ? (
            <div className="fire-notice" role="status">
              {noticeLine}
            </div>
          ) : null}

          {mobileGuideOpen && !reconMode ? (
            <div className="mobile-input-guide">
              <strong>图画好了</strong>
              <span>地图下方还有方格输入和弹种选择。</span>
              <button type="button" onClick={scrollToInput}>
                去输入坐标 ↓
              </button>
            </div>
          ) : null}

          {plottedCount === 2 && typed.length === 0 && !mobileGuideOpen && !reconMode ? (
            <button type="button" className="mobile-input-jump" onClick={scrollToInput}>
              输入坐标 ↓
            </button>
          ) : null}
        </div>

        <aside className={`fire-side-panel ${reconMode ? 'is-recon' : ''}`} ref={sidePanelRef}>
          {reconMode ? (
            <div className="fire-side-section fire-recon-panel">
              <div className="fire-side-label">标绘复核</div>
              <p>完成 A 哨方位与 B 哨距离两条观测后，复核交点。</p>
              <button
                type="button"
                className="btn btn-ghost fire-recon-button"
                disabled={plottedCount < 2 || reconRevealed}
                onClick={reviewPlots}
              >
                {reconRevealed ? '已复核交点' : '复核交点'}
              </button>
              <button
                type="button"
                className="btn btn-ghost fire-recon-button"
                disabled={busy || reconRevealed}
                onClick={autoReview}
              >
                自动复核
              </button>
              <button
                type="button"
                className="btn btn-primary fire-recon-button"
                disabled={!reconReady || !reconRevealed || !onReport}
                onClick={() => onReport?.(plots)}
              >
                向上尉报告
              </button>
            </div>
          ) : (
            <>
              <div className="fire-side-section">
                <div className="fire-side-label">方格输入</div>
                <div className="coordinate-display">
                  <span className={typed.length === 0 ? 'is-empty' : ''}>{typed[0] ?? '—'}</span>
                  <span className={typed.length < 2 ? 'is-empty' : ''}>{typed[1] ?? '—'}</span>
                </div>
                <div className="coordinate-hint">字母 + 数字 · 例如 E4</div>

                <div className="keypad">
                  <div className="keypad-group">
                    <div className="keypad-label">字母</div>
                    <div className="keypad-grid letters">
                      {LETTERS.map((letter) => (
                        <button
                          key={letter}
                          type="button"
                          className={typed[0] === letter ? 'is-pressed' : ''}
                          onClick={() => pressLetter(letter)}
                          disabled={busy || typed.length >= 2}
                        >
                          {letter}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="keypad-group">
                    <div className="keypad-label">数字</div>
                    <div className="keypad-grid numbers">
                      {NUMBERS.map((number) => (
                        <button
                          key={number}
                          type="button"
                          className={typed[1] === number ? 'is-pressed' : ''}
                          onClick={() => pressNumber(number)}
                          disabled={busy || typed.length !== 1}
                        >
                          {number}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="keypad-actions">
                    <button type="button" onClick={backspace} disabled={busy || typed.length === 0}>
                      退格
                    </button>
                    <button type="button" onClick={clearInput} disabled={busy || typed.length === 0}>
                      清空
                    </button>
                  </div>
                </div>
              </div>

              <div className="fire-side-section">
                <div className="fire-side-label">弹种</div>
                <div className="ammo-grid">
                  {AMMO_TYPES.map((item) => {
                    const available = (mission.ammoOptions ?? [mission.ammo]).includes(item.code)
                    const selected = selectedAmmo === item.code
                    return (
                      <button
                        key={item.code}
                        type="button"
                        className={`ammo-button ${selected ? 'is-selected' : available ? '' : 'is-empty'}`}
                        disabled={!available || busy}
                        onClick={() => selectAmmo(item.code)}
                      >
                        <strong>{item.code}</strong>
                        <span>{available ? item.name : '未配发'}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="fire-side-section fire-submit-section">
                <HoldButton disabled={!canSubmit} label="长按提交" onComplete={submit} />
                <div className="submit-hint">
                  {interceptDone && mission.interceptFirstSubmit
                    ? '已确认。再长按一次，发射。'
                    : canSubmit
                      ? '按住约 1 秒提交复核'
                      : directCoordinate
                        ? '先读电文、选择弹种并输入坐标'
                        : '先读电文、标绘并输入方格'}
                </div>
              </div>
            </>
          )}
        </aside>
      </main>

      {telegramOpen ? (
        <PaperReadOverlay
          doc={telegramDoc}
          onClose={closeTelegram}
          closeLabel="收起电文"
          hint={
            directCoordinate
              ? '记下电文中的固定目标，回到地图输入'
              : verificationMode
                ? '用 C 哨距离比对候选点，排除错误的那个'
                : '记下方位与距离，回到地图自己标绘'
          }
        />
      ) : null}

      {paused && !prefire && !firing ? (
        <div className="fire-paused-veil">
          <span>复核中……</span>
        </div>
      ) : null}

      {prefire ? (
        <div className="fire-prefire">
          <p>{mission.postFireLine}</p>
        </div>
      ) : null}

      {flash ? <div className="fire-flash" aria-hidden="true" /> : null}

      {countdown !== null ? (
        <div className="fire-countdown">
          <div className="fire-countdown-kicker">DAMAGE ASSESSMENT</div>
          <div className="fire-countdown-number">{countdown}</div>
          <p>落点观测中……</p>
          <button
            type="button"
            className="text-btn fire-countdown-skip"
            onClick={() => setCountdown(0)}
          >
            跳过观测
          </button>
        </div>
      ) : null}

      {radioOpen ? (
        <div className="fire-radio">
          <div className="fire-radio-card">
            <div className="fire-radio-kicker">INCOMING / 前沿观察哨</div>
            <strong>{mission.observerSignature ?? 'A 哨 · 托马斯'}</strong>
            <p>
              {confirmed === 'miss'
                ? (currentShot?.line ?? '确认未命中。')
                : confirmed === 'ineffective'
                  ? (currentShot?.wrongAmmoLine ?? mission.wrongAmmoLine ?? '命中。未有效杀伤。')
                  : (firedCell && mission.confirmationLines?.[firedCell]) ??
                    currentShot?.line ??
                    mission.confirmationLine ??
                    '确认命中。'}
            </p>
            <span>埃米利奥接收</span>
            <button type="button" className="btn btn-primary fire-radio-continue" onClick={finishMission}>
              {confirmed === 'ineffective'
                ? '重新瞄准'
                : sequenced
                  ? shotIndex + 1 >= sequence.length
                    ? '继续'
                    : '下一发'
                  : confirmed === 'miss'
                    ? missStreak + 1 >= 3
                      ? '继续'
                      : '重新瞄准'
                    : '继续'}
            </button>
          </div>
        </div>
      ) : null}

      {badEndingKind ? (
        <div className={`fire-bad-ending ${badEndingKind === 'ammo' ? 'is-ammo' : ''}`}>
          <div className="fire-bad-ending-card">
            <div className="fire-bad-ending-kicker">
              {badEndingKind === 'ammo' ? 'BAD END / 错误弹种' : 'BAD END / 三次未命中'}
            </div>
            <strong>阿尔瓦罗</strong>
            {badEndingKind === 'ammo' ? (
              <>
                <p>你装的是 HE。那是照明弹任务。</p>
                <p className="fire-bad-ending-detail">
                  高爆弹落在广场的庆祝人群里。礼花没有升空。
                </p>
              </>
            ) : (
              <p>三次未命中。铁巢没有第三次机会。把标绘图交出来。</p>
            )}
            <div className="fire-bad-ending-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRewindBeforeFire}
                disabled={ad.pending}
              >
                {ad.pending && adEnabled ? '广告播放中……' : '回到开火之前'}
              </button>
              {onExitToTitle ? (
                <button type="button" className="btn btn-ghost" onClick={onExitToTitle}>
                  返回标题
                </button>
              ) : null}
            </div>
            {adEnabled && ad.message ? (
              <p className="fire-bad-ending-detail">{ad.message}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  )
}
