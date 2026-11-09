import { useEffect, useMemo, useRef, useState } from 'react'
import type { Mission, ObservationSpec } from '../content/missions'
import { audio } from '../game/audio'
import { cellFromPoint } from '../game/geometry'
import { missionIntersections } from '../game/missionGeometry'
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
const AMMO = ['HE', 'AP', 'TEAR', 'STAR'] as const

export function FireControl({ mission, onFire, onIntercept, interceptDone = false }: FireControlProps) {
  const [plotted, setPlotted] = useState<Set<string>>(() => new Set())
  const [selectedObs, setSelectedObs] = useState<string | null>(null)
  const [selectedIntersection, setSelectedIntersection] = useState<number | null>(null)
  const [selectedCell, setSelectedCell] = useState<string | null>(null)
  const [hoverCode, setHoverCode] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [errors, setErrors] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [coachLine, setCoachLine] = useState('')
  const [paused, setPaused] = useState(false)
  const [prefire, setPrefire] = useState(false)
  const [firing, setFiring] = useState(false)
  const [result, setResult] = useState(false)
  const [flash, setFlash] = useState(false)
  const [impactCell, setImpactCell] = useState<string | null>(null)
  const sidePanelRef = useRef<HTMLElement>(null)

  const intersections = useMemo(() => missionIntersections(mission), [mission])
  const plottedCount = mission.observations.filter((item) => plotted.has(item.id)).length
  const currentStep = useMemo(() => {
    if (selectedCell) return 3
    if (plottedCount === 2) return 2
    if (plottedCount > 0 || selectedObs) return 1
    return 0
  }, [plottedCount, selectedCell, selectedObs])

  useEffect(() => {
    if (!interceptDone) return
    setPaused(false)
    setCoachLine('确认无误。开火。')
  }, [interceptDone])

  const busy = paused || prefire || firing || result

  const selectObservation = (obs: ObservationSpec) => {
    if (busy) return
    if (plotted.has(obs.id)) {
      setCoachLine('这一条已经标绘过了。要重画，先清除标绘。')
      return
    }
    setSelectedObs(obs.id)
    setCoachLine(`点地图上的 ${obs.post} 哨位，把${obs.kind === 'bearing' ? '方位线' : '距离圆'}画出来。`)
    audio.playSfx('button', { volume: 0.25 })
  }

  const selectPost = (postId: ObservationSpec['post']) => {
    if (busy) return
    const obs = mission.observations.find((item) => item.id === selectedObs)
    if (!obs) {
      setCoachLine('先在左边的观测报告里选一行。')
      return
    }
    if (obs.post !== postId) {
      setCoachLine(`这份报告来自 ${obs.post} 哨，不是 ${postId} 哨。`)
      audio.synthError()
      return
    }
    const next = new Set(plotted)
    next.add(obs.id)
    setPlotted(next)
    setSelectedObs(null)
    setSelectedIntersection(null)
    setSelectedCell(null)
    setHoverCode(null)
    setTyped('')
    if (next.size === 2) {
      setCoachLine('两条观测已经画好。点地图上的交点。')
    } else {
      setCoachLine('再选另一行报告，点对应哨位。')
    }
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

  const clearPlots = () => {
    if (busy) return
    setPlotted(new Set())
    setSelectedObs(null)
    setSelectedIntersection(null)
    setSelectedCell(null)
    setHoverCode(null)
    setTyped('')
    setErrors(0)
    setShowHint(false)
    setCoachLine('')
    setImpactCell(null)
  }

  const pressLetter = (letter: string) => {
    if (busy) return
    if (typed.length >= 2) return
    if (typed.length === 0) {
      setTyped(letter)
    } else {
      setTyped(letter)
    }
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
      </header>

      <main className="fire-layout">
        <div className="fire-map-panel">
          <div className="fire-map-top">
            <div>
              <span className="fire-label">目标</span>
              <strong>{mission.targetName}</strong>
            </div>
            <div className="fire-map-top-right">
              <span className="fire-label">弹种</span>
              <strong>HE / 高爆</strong>
            </div>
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

          <div className="observation-card">
            <div className="observation-head">
              <span>观测报告</span>
              <span className="mono">{mission.orderCode}</span>
            </div>
            {mission.observations.map((obs) => {
              const isPlotted = plotted.has(obs.id)
              return (
                <button
                  key={obs.id}
                  type="button"
                  className={`observation-row ${selectedObs === obs.id ? 'is-selected' : ''} ${isPlotted ? 'is-plotted' : ''}`}
                  onClick={() => selectObservation(obs)}
                >
                  <span className="obs-post">{obs.post}</span>
                  <span className="obs-copy">
                    <span className="obs-kind">{obs.kind === 'bearing' ? '方位' : '距离'}</span>
                    <span className="obs-value">{obs.label}</span>
                  </span>
                  <span className="obs-state">{isPlotted ? '已标绘' : selectedObs === obs.id ? '待点哨位' : '标绘'}</span>
                </button>
              )
            })}
            <div className="observation-foot">
              <span>点报告行 → 点对应哨位</span>
              <button type="button" className="text-btn" onClick={clearPlots} disabled={busy || plottedCount === 0}>
                清除标绘
              </button>
            </div>
          </div>

          <TacticalMap
            mission={mission}
            plotted={plotted}
            selectedObservation={selectedObs}
            selectedIntersection={selectedIntersection}
            selectedCell={selectedCell}
            hoverCode={hoverCode}
            hint={showHint}
            impactCell={impactCell}
            onSelectPost={selectPost}
            onSelectIntersection={selectIntersection}
            onHoverCell={setHoverCode}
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
              {AMMO.map((ammo) => {
                const available = ammo === 'HE'
                return (
                  <button
                    key={ammo}
                    type="button"
                    className={`ammo-button ${available ? 'is-selected' : 'is-empty'}`}
                    disabled={!available || busy}
                  >
                    <strong>{ammo}</strong>
                    <span>{available ? '高爆' : '已耗尽'}</span>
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
                  : '先完成标绘与方格输入'}
            </div>
          </div>
        </aside>
      </main>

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
