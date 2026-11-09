import { useEffect, useMemo, useRef, useState } from 'react'
import type { Mission } from '../content/missions'
import { AMMO_BY_CODE, AMMO_TYPES } from '../content/missions'
import { observationTelegram } from '../content/files'
import { audio } from '../game/audio'
import { cellFromPoint } from '../game/geometry'
import {
  computePlotIntersections,
  correctPlotIntersectionIndex,
  missionPlots,
  type Plot,
  type PlotMap,
  type PlotPost,
  type PlotTool,
} from '../game/plotting'
import { PaperReadOverlay } from './PaperView'
import { TacticalMap } from './TacticalMap'

interface FireControlProps {
  mission: Mission
  onFire: () => void
  onIntercept?: () => void
  interceptDone?: boolean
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

export function FireControl({ mission, onFire, onIntercept, interceptDone = false }: FireControlProps) {
  const [plots, setPlots] = useState<PlotMap>({})
  const [tool, setTool] = useState<PlotTool | null>(null)
  const [telegramOpen, setTelegramOpen] = useState(false)
  const [telegramRead, setTelegramRead] = useState(false)
  const [selectedIntersection, setSelectedIntersection] = useState<number | null>(null)
  const [selectedCell, setSelectedCell] = useState<string | null>(null)
  const [hoverCode, setHoverCode] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [errors, setErrors] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [coachLine, setCoachLine] = useState('先打开观察哨电文。')
  const [paused, setPaused] = useState(false)
  const [prefire, setPrefire] = useState(false)
  const [firing, setFiring] = useState(false)
  const [result, setResult] = useState(false)
  const [flash, setFlash] = useState(false)
  const [impactCell, setImpactCell] = useState<string | null>(null)
  const sidePanelRef = useRef<HTMLElement>(null)

  const intersections = useMemo(() => computePlotIntersections(plots), [plots])
  const telegramDoc = useMemo(() => observationTelegram(mission), [mission])
  const plottedCount = Object.keys(plots).length
  const busy = paused || prefire || firing || result
  const drawingEnabled = telegramRead && !busy
  const currentStep = !telegramRead
    ? 0
    : plottedCount === 0
      ? 1
      : plottedCount === 1
        ? 2
        : !selectedCell
          ? 3
          : 4

  useEffect(() => {
    if (!interceptDone) return
    setPaused(false)
    setCoachLine('确认无误。开火。')
  }, [interceptDone])

  const openTelegram = () => {
    if (busy) return
    setTelegramOpen(true)
    audio.playSfx('papers', { volume: 0.5, duration: 0.9 })
  }

  const closeTelegram = () => {
    setTelegramOpen(false)
    if (!telegramRead) {
      setTelegramRead(true)
      setTool('bearing')
      setCoachLine('电文读完了。选方位线或距离圆，从 A / B 哨位按住拖出。')
    }
  }

  const selectTool = (next: PlotTool) => {
    if (!telegramRead) {
      setCoachLine('先打开观察哨电文。')
      return
    }
    if (busy) return
    setTool(next)
    setCoachLine(
      next === 'bearing'
        ? '方位线已选。从 A / B 哨位按住，拖出报告上的角度。'
        : '距离圆已选。从 A / B 哨位按住，拖出报告上的距离。',
    )
    audio.playSfx('button', { volume: 0.25 })
  }

  const handlePlot = (post: PlotPost, plot: Plot) => {
    if (busy) return
    const next: PlotMap = { ...plots, [post]: plot }
    setPlots(next)
    setSelectedIntersection(null)
    setSelectedCell(null)
    setHoverCode(null)
    setTyped('')
    setErrors(0)
    setShowHint(false)
    setImpactCell(null)

    const nextIntersections = computePlotIntersections(next)
    if (Object.keys(next).length < 2) {
      setCoachLine(`${post} 哨的${plot.kind === 'bearing' ? '方位线' : '距离圆'}已落图。再画另一条观测。`)
      return
    }
    if (nextIntersections.length === 0) {
      setCoachLine('两条观测没有交点。检查方位/距离，或清除后重画。')
      return
    }
    setCoachLine('交点出现了。点地图上的交点，读出方格编号。')
  }

  const clearPlots = () => {
    if (busy) return
    setPlots({})
    setSelectedIntersection(null)
    setSelectedCell(null)
    setHoverCode(null)
    setTyped('')
    setErrors(0)
    setShowHint(false)
    setImpactCell(null)
    setCoachLine('标绘已清除。重新从 A / B 哨位开始。')
    audio.playSfx('button', { volume: 0.2 })
  }

  const selectIntersection = (index: number) => {
    if (busy) return
    const point = intersections[index]
    if (!point) return
    const cell = cellFromPoint(point)
    if (!cell) return
    setSelectedIntersection(index)
    setSelectedCell(cell.code)
    setHoverCode(cell.code)
    setTyped('')
    setCoachLine(`交点落在 ${cell.code} 方格。读出来，敲进右侧。`)
    if (window.matchMedia('(max-width: 950px)').matches) {
      window.setTimeout(() => {
        sidePanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
    }
  }

  const skipPlotting = () => {
    if (busy) return
    const correct = missionPlots(mission)
    const points = computePlotIntersections(correct)
    const correctIndex = correctPlotIntersectionIndex(mission, points)
    setPlots(correct)
    setTelegramRead(true)
    setSelectedIntersection(correctIndex >= 0 ? correctIndex : 0)
    setSelectedCell(mission.targetCell)
    setHoverCode(mission.targetCell)
    setTyped(mission.targetCell)
    setErrors(0)
    setShowHint(false)
    setImpactCell(null)
    setCoachLine('标绘已自动装订。检查方格，长按提交复核。')
    audio.playSfx('button', { volume: 0.3 })
  }

  const pressLetter = (letter: string) => {
    if (busy) return
    if (typed.length >= 2) return
    setTyped(letter)
    audio.synthClick()
  }

  const pressNumber = (number: string) => {
    if (busy) return
    if (typed.length === 0) {
      setCoachLine('先输入方格字母，再输入数字。')
      return
    }
    if (typed.length === 1) {
      setTyped(typed + number)
      audio.synthClick()
    }
  }

  const backspace = () => {
    if (busy) return
    setTyped((value) => value.slice(0, -1))
    audio.playSfx('button', { volume: 0.18 })
  }

  const clearInput = () => {
    if (busy) return
    setTyped('')
    audio.playSfx('button', { volume: 0.18 })
  }

  const startFire = () => {
    if (mission.postFireLine) {
      setPrefire(true)
      window.setTimeout(() => {
        setPrefire(false)
        setFiring(true)
        setFlash(true)
        setImpactCell(mission.targetCell)
        audio.fireSequence()
        window.setTimeout(() => setFlash(false), 220)
        window.setTimeout(() => {
          setFiring(false)
          setResult(true)
        }, 1900)
      }, 2400)
      return
    }
    setFiring(true)
    setFlash(true)
    setImpactCell(mission.targetCell)
    audio.fireSequence()
    window.setTimeout(() => setFlash(false), 220)
    window.setTimeout(() => {
      setFiring(false)
      setResult(true)
    }, 1900)
  }

  const submit = () => {
    if (busy) return
    if (!selectedCell) {
      setCoachLine('先点地图上的交点，选出一个方格。')
      return
    }
    if (typed.length !== 2) {
      setCoachLine('方格编号由字母和数字组成，例如 E4。')
      return
    }
    if (typed !== selectedCell) {
      setCoachLine(`你输入的是 ${typed}，地图上选中的是 ${selectedCell}。核对一下。`)
      setTyped('')
      audio.synthError()
      return
    }
    if (typed !== mission.targetCell) {
      const nextErrors = errors + 1
      setErrors(nextErrors)
      setShowHint(nextErrors >= 2)
      setTyped('')
      setCoachLine(nextErrors >= 2 ? mission.hintLine : mission.wrongLine)
      audio.synthError()
      return
    }
    if (mission.interceptFirstSubmit && !interceptDone) {
      setPaused(true)
      setCoachLine('卡洛斯按住了发射按钮。')
      onIntercept?.()
      return
    }
    startFire()
  }

  const canSubmit = Boolean(selectedCell) && typed.length === 2 && !busy
  const ammo = AMMO_BY_CODE[mission.ammo]

  return (
    <section className={`fire-control scene-root ${firing ? 'is-firing' : ''} ${busy ? 'is-busy' : ''}`}>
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
        <div className="fire-header-ammo">
          <span>配发弹种</span>
          <strong>{ammo.code} / {ammo.name}</strong>
        </div>
      </header>

      <main className="fire-layout">
        <aside className="fire-report-panel">
          <div className="fire-report-block">
            <div className="fire-side-label">任务目标</div>
            <strong>{mission.targetName}</strong>
            <span>{mission.orderCode} · 铁巢炮组</span>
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

          <div className="fire-tools">
            <div className="fire-side-label">标绘工具</div>
            <div className="tool-grid">
              <button
                type="button"
                className={`tool-button ${tool === 'bearing' ? 'is-active' : ''}`}
                onClick={() => selectTool('bearing')}
                disabled={!telegramRead || busy}
              >
                方位线
                <span>从哨位拖出角度</span>
              </button>
              <button
                type="button"
                className={`tool-button ${tool === 'distance' ? 'is-active' : ''}`}
                onClick={() => selectTool('distance')}
                disabled={!telegramRead || busy}
              >
                距离圆
                <span>从哨位拖出半径</span>
              </button>
            </div>
            <button type="button" className="text-btn" onClick={clearPlots} disabled={busy || plottedCount === 0}>
              清除标绘
            </button>
          </div>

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

          <button type="button" className="skip-plot" onClick={skipPlotting} disabled={busy}>
            跳过标绘
            <span>自动画线并填入方格</span>
          </button>
        </aside>

        <div className="fire-map-panel">
          <TacticalMap
            mission={mission}
            plots={plots}
            tool={tool}
            drawingEnabled={drawingEnabled}
            intersections={intersections}
            selectedIntersection={selectedIntersection}
            selectedCell={selectedCell}
            hoverCode={hoverCode}
            hint={showHint}
            impactCell={impactCell}
            onPlot={handlePlot}
            onSelectIntersection={selectIntersection}
            onHoverCell={setHoverCode}
            onCoach={setCoachLine}
          />
          <div className={`fire-coach ${showHint ? 'is-hint' : ''}`}>
            <span className="fire-coach-label">卡洛斯</span>
            <span>{coachLine || mission.firePrompt}</span>
          </div>
        </div>

        <aside className="fire-side-panel" ref={sidePanelRef}>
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
                const available = item.code === mission.ammo
                return (
                  <button
                    key={item.code}
                    type="button"
                    className={`ammo-button ${available ? 'is-selected' : 'is-empty'}`}
                    disabled={!available || busy}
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
                  : '先读电文、标绘并输入方格'}
            </div>
          </div>
        </aside>
      </main>

      {telegramOpen ? (
        <PaperReadOverlay
          doc={telegramDoc}
          onClose={closeTelegram}
          closeLabel="收起电文"
          hint="记下方位与距离，回到地图自己标绘"
        />
      ) : null}

      {paused && !prefire && !firing && !result ? (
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

      {result ? (
        <div className="fire-result">
          <div className="fire-result-card">
            <div className="fire-result-kicker">FIRE CONTROL / RESULT</div>
            <div className="fire-result-title">命中</div>
            <p>{mission.successLine}</p>
            <div className="fire-result-meta">
              目标方格 <strong>{mission.targetCell}</strong>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                audio.playSfx('button', { volume: 0.5 })
                onFire()
              }}
            >
              继续
            </button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
