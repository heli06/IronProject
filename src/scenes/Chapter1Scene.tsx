import { useCallback, useEffect, useMemo, useState } from 'react'
import { audio } from '../game/audio'
import { DialogueHistoryButton } from '../game/DialogueHistory'
import { useGameSave } from '../game/SaveContext'
import { DEFAULT_FLAGS } from '../game/save'
import type { StoryFlags } from '../game/types'
import {
  CHAPTER1_AFTERMATH,
  CHAPTER1_AWARD,
  CHAPTER1_DEVIATION,
  CHAPTER1_FLARE_BRIEF,
  CHAPTER1_REQUEST,
  CHAPTER1_TARGETS,
} from '../content/chapter1'
import { MISSIONS } from '../content/missions'
import { ST_ANTON_MAP } from '../content/map'
import { ST_ANTON_PAPER } from '../content/newspapers'
import { DialogueBox } from '../components/DialogueBox'
import { FireControl } from '../components/FireControl'
import { NewspaperView } from '../components/PaperView'
import { SceneSubtitleTransition } from '../components/SceneSubtitleTransition'
import { PauseMenuButton, SoundToggleButton } from '../components/TopBarControls'
import bgTurret from '../../assets/images/bg-turret.webp'

type Stage =
  | 'title'
  | 'award'
  | 'request'
  | 'targets'
  | 'mission1'
  | 'mission2'
  | 'mission3'
  | 'deviation'
  | 'aftermath'
  | 'flareTransition'
  | 'flareBrief'
  | 'flare'
  | 'paper'
  | 'done'

interface Chapter1SceneProps {
  onComplete: () => void
  onExitToTitle: () => void
  onOpenSettings: () => void
  canSkip?: boolean
}

const SCRIPTS = {
  award: CHAPTER1_AWARD,
  request: CHAPTER1_REQUEST,
  targets: CHAPTER1_TARGETS,
  deviation: CHAPTER1_DEVIATION,
  aftermath: CHAPTER1_AFTERMATH,
  flareBrief: CHAPTER1_FLARE_BRIEF,
}

export function Chapter1Scene({
  onComplete,
  onExitToTitle,
  onOpenSettings,
  canSkip = false,
}: Chapter1SceneProps) {
  const { save, setProgress } = useGameSave()
  const initialStage = useMemo<Stage>(() => {
    switch (save.progress?.checkpoint) {
      case 'chapter1_targets':
        return 'mission1'
      case 'chapter1_mission2':
        return 'mission2'
      case 'chapter1_mission3':
        return 'mission3'
      case 'chapter1_paper':
        return 'paper'
      case 'chapter1_deviation':
        return 'deviation'
      case 'chapter1_aftermath':
        return 'aftermath'
      case 'chapter1_flare':
        return 'flareTransition'
      case 'chapter1_done':
        return 'done'
      default:
        return 'title'
    }
  }, [])
  const [stage, setStage] = useState<Stage>(initialStage)

  const flags = save.progress?.flags ?? DEFAULT_FLAGS
  const script = SCRIPTS[stage as keyof typeof SCRIPTS]

  useEffect(() => {
    audio.stopAmbience('hum')
    const battle = stage === 'mission1' || stage === 'mission2' || stage === 'mission3' || stage === 'flare'
    audio.playBgm(battle ? 'battle' : 'depot', { level: battle ? 0.42 : 0.44 })
  }, [stage])

  const saveChapter = useCallback(
    async (
      checkpoint:
        | 'chapter1_targets'
        | 'chapter1_mission2'
        | 'chapter1_mission3'
        | 'chapter1_paper'
        | 'chapter1_deviation'
        | 'chapter1_aftermath'
        | 'chapter1_flare'
        | 'chapter1_done',
      nextFlags: StoryFlags = flags,
    ) => {
      await setProgress({ checkpoint, flags: { ...nextFlags }, completed: false })
    },
    [flags, setProgress],
  )

  const handleDialogueComplete = () => {
    switch (stage) {
      case 'award':
        setStage('request')
        break
      case 'request':
        setStage('targets')
        break
      case 'targets':
        void saveChapter('chapter1_targets')
        setStage('mission1')
        break
      case 'deviation':
        void saveChapter('chapter1_aftermath')
        setStage('aftermath')
        break
      case 'aftermath':
        void saveChapter('chapter1_flare')
        setStage('flareTransition')
        break
      case 'flareBrief':
        setStage('flare')
        break
      default:
        break
    }
  }

  const handleThirdTargetFire = async (cell?: string) => {
    const directHit = cell === MISSIONS.stAnton3.targetCell
    const nextFlags: StoryFlags = {
      ...flags,
      mariaFate: directHit ? 'killed' : 'injured',
      mariaSaved: !directHit,
      goodwill: flags.goodwill + (directHit ? 0 : 1),
    }
    if (directHit) {
      await saveChapter('chapter1_aftermath', nextFlags)
      setStage('aftermath')
      return
    }
    await saveChapter('chapter1_deviation', nextFlags)
    setStage('deviation')
  }

  const handlePaperClose = () => {
    void saveChapter('chapter1_done')
    setStage('done')
  }

  const handleSkip = () => {
    if (stage === 'award' || stage === 'request' || stage === 'targets') {
      void saveChapter('chapter1_targets')
      setStage('mission1')
      return
    }
    if (stage === 'deviation' || stage === 'aftermath' || stage === 'flareBrief') {
      void saveChapter('chapter1_flare')
      setStage('flare')
    }
  }

  if (stage === 'title') {
    return (
      <section className="ending-card scene-root chapter1-card">
        <div className="ending-kicker">CHAPTER 01 / ST. ANTON</div>
        <div className="ending-title">第1章 · 圣安东</div>
        <div className="ending-rule" />
        <div className="ending-sub">王历四十七年 · 九月十六日</div>
        <div className="ending-sub">利伯塔控制区 · 圣安东</div>
        <button type="button" className="btn btn-primary" onClick={() => setStage('award')}>
          开始
        </button>
      </section>
    )
  }

  if (stage === 'done') {
    return (
      <section className="ending-card scene-root chapter1-card">
        <div className="ending-kicker">CHAPTER 01 / ST. ANTON</div>
        <div className="ending-title">第1章 · 圣安东</div>
        <div className="ending-rule" />
        <div className="ending-sub">完</div>
        <button type="button" className="btn btn-primary" onClick={onComplete}>
          进入第2章
        </button>
      </section>
    )
  }

  if (stage === 'paper') {
    return <NewspaperView paper={ST_ANTON_PAPER} onClose={handlePaperClose} closeLabel="放下报纸" />
  }

  if (stage === 'mission1') {
    return (
      <FireControl
        key={MISSIONS.stAnton1.id}
        mission={MISSIONS.stAnton1}
        mapData={ST_ANTON_MAP}
        allowMiss
        onExitToTitle={onExitToTitle}
        onFire={() => {
          void saveChapter('chapter1_mission2').then(() => setStage('mission2'))
        }}
      />
    )
  }

  if (stage === 'mission2') {
    return (
      <FireControl
        key={MISSIONS.stAnton2.id}
        mission={MISSIONS.stAnton2}
        mapData={ST_ANTON_MAP}
        allowMiss
        onExitToTitle={onExitToTitle}
        onFire={() => {
          void saveChapter('chapter1_mission3').then(() => setStage('mission3'))
        }}
      />
    )
  }

  if (stage === 'mission3') {
    return (
      <FireControl
        key={MISSIONS.stAnton3.id}
        mission={MISSIONS.stAnton3}
        mapData={ST_ANTON_MAP}
        allowMiss
        onExitToTitle={onExitToTitle}
        onFire={handleThirdTargetFire}
      />
    )
  }

  if (stage === 'flareTransition') {
    return <SceneSubtitleTransition text="当天晚些时候" onDone={() => setStage('flareBrief')} />
  }

  if (stage === 'flare') {
    return (
      <FireControl
        key={MISSIONS.stAntonFlare.id}
        mission={MISSIONS.stAntonFlare}
        mapData={ST_ANTON_MAP}
        allowMiss
        onExitToTitle={onExitToTitle}
        onFire={() => {
          void saveChapter('chapter1_paper').then(() => setStage('paper'))
        }}
      />
    )
  }

  return (
    <section className="prologue-scene scene-root chapter1-scene">
      <div className="prologue-backdrop with-art" aria-hidden="true">
        <div className="prologue-bg-art">
          <img
            className="is-art-active"
            src={bgTurret}
            alt=""
            draggable={false}
          />
        </div>
      </div>
      <div className="scene-shade soft" />
      <div className="lamp-glow" />
      <div className="vignette" />

      <header className="top-bar prologue-top">
        <div className="chapter-label">
          <strong>第1章</strong>
          <span>圣安东</span>
          <span className="prologue-location">王历四十七年 · 九月十六日</span>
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
            subtitle="第1章 · 圣安东"
          />
        </div>
      </header>

      {script ? (
        <DialogueBox
          key={stage}
          script={script}
          onComplete={handleDialogueComplete}
          nameOverrides={{
            alvaro: { role: '上尉 / 炮长' },
          }}
        />
      ) : null}
    </section>
  )
}
