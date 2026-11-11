import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { audio } from '../game/audio'
import { DialogueHistoryButton } from '../game/DialogueHistory'
import { useGameSave } from '../game/SaveContext'
import { DEFAULT_FLAGS } from '../game/save'
import type { Checkpoint, StoryFlags } from '../game/types'
import {
  CHAPTER3_AFTERMATH,
  CHAPTER3_CONFRONTATION,
  CHAPTER3_DAY,
  CHAPTER3_LUCIA_SILENCE,
  CHAPTER3_LUCIA_TRUTH,
  CHAPTER3_WAKE,
} from '../content/chapter3'
import { CHAPTER3_PAPER } from '../content/newspapers'
import { DialogueBox } from '../components/DialogueBox'
import { NewspaperView } from '../components/PaperView'
import { SceneSubtitleTransition } from '../components/SceneSubtitleTransition'
import { PauseMenuButton, SoundToggleButton } from '../components/TopBarControls'
import bgTurret from '../../assets/images/bg-turret.webp'

type Stage =
  | 'title'
  | 'opening'
  | 'wake'
  | 'confrontation'
  | 'execution'
  | 'aftermath'
  | 'pistolChoice'
  | 'dayTransition'
  | 'day'
  | 'truthChoice'
  | 'truth'
  | 'silence'
  | 'paper'
  | 'done'

const CHAPTER3_SCRIPTS = {
  wake: CHAPTER3_WAKE,
  confrontation: CHAPTER3_CONFRONTATION,
  aftermath: CHAPTER3_AFTERMATH,
  day: CHAPTER3_DAY,
  truth: CHAPTER3_LUCIA_TRUTH,
  silence: CHAPTER3_LUCIA_SILENCE,
}

interface Chapter3SceneProps {
  onComplete: () => void
  onExitToTitle: () => void
  onOpenSettings: () => void
  canSkip?: boolean
}

function Chapter3Transition({
  kicker,
  title,
  subtitle,
  onDone,
}: {
  kicker: string
  title: string
  subtitle: string
  onDone: () => void
}) {
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const timer = window.setTimeout(() => doneRef.current(), 2300)
    return () => window.clearTimeout(timer)
  }, [kicker, title, subtitle])

  return (
    <section className="chapter-transition" aria-live="polite">
      <div className="chapter-transition-kicker">{kicker}</div>
      <div className="chapter-transition-title">{title}</div>
      <div className="chapter-transition-sub">{subtitle}</div>
    </section>
  )
}

function Chapter3Execution({ onDone }: { onDone: () => void }) {
  const [flash, setFlash] = useState(0)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const timers: number[] = []
    const shots = [420, 940, 1460]
    shots.forEach((delay, index) => {
      timers.push(
        window.setTimeout(() => {
          audio.playSfx('gunshot', { volume: 1 })
          setFlash(index + 1)
          timers.push(window.setTimeout(() => setFlash(0), 210))
        }, delay),
      )
    })
    timers.push(window.setTimeout(() => doneRef.current(), 3000))
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [])

  return (
    <section className="chapter3-execution">
      <div className={`chapter3-flash ${flash > 0 ? 'is-on' : ''}`} aria-hidden="true" />
    </section>
  )
}

export function Chapter3Scene({
  onComplete,
  onExitToTitle,
  onOpenSettings,
  canSkip = false,
}: Chapter3SceneProps) {
  const { save, setProgress } = useGameSave()
  const initialStage = useMemo<Stage>(() => {
    switch (save.progress?.checkpoint) {
      case 'chapter3_wake':
        return 'wake'
      case 'chapter3_confrontation':
        return 'confrontation'
      case 'chapter3_execution':
        return 'execution'
      case 'chapter3_aftermath':
        return 'aftermath'
      case 'chapter3_pistol':
        return 'pistolChoice'
      case 'chapter3_day':
        return 'day'
      case 'chapter3_truth':
        return 'truth'
      case 'chapter3_silence':
        return 'silence'
      case 'chapter3_paper':
        return 'paper'
      case 'chapter3_done':
        return 'done'
      default:
        return 'title'
    }
  }, [])
  const [stage, setStage] = useState<Stage>(initialStage)
  const flags = save.progress?.flags ?? DEFAULT_FLAGS
  const script = CHAPTER3_SCRIPTS[stage as keyof typeof CHAPTER3_SCRIPTS]

  useEffect(() => {
    audio.stopAmbience('hum', 600)
    audio.playBgm('sad', { level: 0.3 })
  }, [])

  const saveChapter = useCallback(
    async (checkpoint: Checkpoint, nextFlags: StoryFlags = flags) => {
      await setProgress({ checkpoint, flags: { ...nextFlags }, completed: false })
    },
    [flags, setProgress],
  )

  const handleDialogueComplete = () => {
    switch (stage) {
      case 'wake':
        void saveChapter('chapter3_confrontation')
        setStage('confrontation')
        break
      case 'confrontation':
        void saveChapter('chapter3_execution')
        setStage('execution')
        break
      case 'aftermath':
        void saveChapter('chapter3_pistol')
        setStage('pistolChoice')
        break
      case 'day':
        setStage('truthChoice')
        break
      case 'truth':
      case 'silence':
        void saveChapter('chapter3_paper')
        setStage('paper')
        break
      default:
        break
    }
  }

  const handlePistolChoice = async (hide: boolean) => {
    const nextFlags: StoryFlags = { ...flags, hasPistol: hide }
    await saveChapter('chapter3_day', nextFlags)
    setStage('dayTransition')
  }

  const handleTruthChoice = async (truth: boolean) => {
    const nextFlags: StoryFlags = {
      ...flags,
      goodwill:
        (flags.mariaSaved ? 1 : 0) +
        (flags.chapter2ToldTruth ? 1 : 0) +
        (truth ? 1 : 0) +
        (flags.chapter4LeafletHidden ? 1 : 0),
      chapter3ToldTruth: truth,
    }
    await saveChapter(truth ? 'chapter3_truth' : 'chapter3_silence', nextFlags)
    setStage(truth ? 'truth' : 'silence')
  }

  const handlePaperClose = async () => {
    await saveChapter('chapter3_done')
    setStage('done')
  }

  const handleSkip = () => {
    if (stage === 'wake' || stage === 'confrontation' || stage === 'aftermath') {
      void saveChapter('chapter3_pistol')
      setStage('pistolChoice')
      return
    }
    if (stage === 'day') {
      setStage('truthChoice')
      return
    }
    if (stage === 'truth' || stage === 'silence') {
      void saveChapter('chapter3_paper')
      setStage('paper')
    }
  }

  if (stage === 'title') {
    return (
      <section className="ending-card scene-root chapter3-card">
        <div className="ending-kicker">CHAPTER 03 / PARTING</div>
        <div className="ending-title">第3章 · 别离</div>
        <div className="ending-rule" />
        <div className="ending-sub">王历四十七年 · 九月二十三日</div>
        <div className="ending-sub">圣安东 · 铁巢炮组</div>
        <button type="button" className="btn btn-primary" onClick={() => setStage('opening')}>
          开始
        </button>
      </section>
    )
  }

  if (stage === 'done') {
    return (
      <section className="ending-card scene-root chapter3-card">
        <div className="ending-kicker">CHAPTER 03 / PARTING</div>
        <div className="ending-title">第3章 · 别离</div>
        <div className="ending-rule" />
        <div className="ending-sub">完</div>
        <button type="button" className="btn btn-primary" onClick={onComplete}>
          进入第4章
        </button>
      </section>
    )
  }

  if (stage === 'opening') {
    return (
      <Chapter3Transition
        kicker="NIGHT / 铁巢炮组"
        title="经历了一天的战事"
        subtitle="你疲惫至极，陷入了深沉的睡眠……"
        onDone={() => {
          void saveChapter('chapter3_wake')
          setStage('wake')
        }}
      />
    )
  }

  if (stage === 'execution') {
    return (
      <Chapter3Execution
        onDone={() => {
          void saveChapter('chapter3_aftermath')
          setStage('aftermath')
        }}
      />
    )
  }

  if (stage === 'pistolChoice') {
    return (
      <section className="chapter3-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="chapter3-choice">
          <div className="chapter3-choice-card">
            <div className="chapter3-choice-kicker">DECISION / 卡洛斯的工具箱</div>
            <h2>工具箱里有一把私藏的手枪。</h2>
            <button type="button" className="btn btn-primary" onClick={() => handlePistolChoice(true)}>
              把枪藏进自己的铺位
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => handlePistolChoice(false)}>
              把枪交给上尉
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'dayTransition') {
    return <SceneSubtitleTransition text="第二天白天" onDone={() => setStage('day')} />
  }

  if (stage === 'truthChoice') {
    return (
      <section className="chapter3-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="chapter3-choice">
          <div className="chapter3-choice-card">
            <div className="chapter3-choice-kicker">REPLY / 露西亚</div>
            <h2>露西亚在等你的回答。</h2>
            <button type="button" className="btn btn-primary" onClick={() => handleTruthChoice(true)}>
              卡洛斯试图逃走，被上尉执行军法。
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => handleTruthChoice(false)}>
              什么也不说。
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'paper') {
    return <NewspaperView paper={CHAPTER3_PAPER} onClose={handlePaperClose} closeLabel="放下报纸" />
  }

  return (
    <section className="prologue-scene scene-root chapter3-scene">
      <div className="prologue-backdrop with-art" aria-hidden="true">
        <div className="prologue-bg-art">
          <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
        </div>
      </div>
      <div className="chapter3-dark" aria-hidden="true" />
      <div className="scene-shade soft" />
      <div className="vignette" />
      <header className="top-bar prologue-top">
        <div className="chapter-label">
          <strong>第3章</strong>
          <span>别离</span>
          <span className="prologue-location">王历四十七年 · 九月二十三日</span>
        </div>
        <div className="top-actions prologue-top-actions">
          <DialogueHistoryButton />
          {canSkip && script ? (
            <button type="button" className="btn btn-small chapter-skip-btn" onClick={handleSkip}>
              跳过对话 →
            </button>
          ) : null}
          <SoundToggleButton />
          <PauseMenuButton
            onOpenSettings={onOpenSettings}
            onExitToTitle={onExitToTitle}
            subtitle="第3章 · 别离"
          />
        </div>
      </header>

      {script ? (
        <DialogueBox
          key={stage}
          script={script}
          onComplete={handleDialogueComplete}
          nameOverrides={{ alvaro: { shortName: '上尉', role: '上尉 / 炮长' } }}
        />
      ) : null}
    </section>
  )
}
