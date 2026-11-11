import { useCallback, useEffect, useMemo, useState } from 'react'
import { audio } from '../game/audio'
import { useGameSave } from '../game/SaveContext'
import type { Checkpoint, ScriptLine, SpeakerId } from '../game/types'
import {
  ASSIGNMENT_LETTER,
  COORDINATE_REPLY,
  DAILY_PAPER_ITEM,
  HOSPITAL_ORDER,
  TRAINING_ORDER,
  observationTelegram,
  type PaperDoc,
} from '../content/files'
import { DAILY_PAPER, NIGHT_PAPER } from '../content/newspapers'
import { MISSIONS } from '../content/missions'
import {
  AFTER_MISSION_1,
  AFTER_MISSION_2,
  CHAT_SCRIPTS,
  HOSPITAL_BRIEFING,
  HOSPITAL_INTERCEPT,
  NIGHT_INTRO,
  OPENING,
  TUTORIAL_BRIEFING,
} from '../content/scripts'
import type { Script } from '../game/types'
import { DialogueBox } from '../components/DialogueBox'
import { CharacterStrip } from '../components/CharacterStrip'
import { FileRack } from '../components/FileRack'
import { PaperReadOverlay } from '../components/PaperView'
import { NewspaperView } from '../components/PaperView'
import { FireControl } from '../components/FireControl'
import { Modal } from '../components/Modal'
import { FileIcon, MenuIcon, SpeakerOffIcon, SpeakerOnIcon } from '../components/Icons'
import bgTurret from '../../assets/images/bg-turret.webp'
import bgCorridor from '../../assets/images/bg-corridor.webp'
import { SceneSubtitleTransition } from '../components/SceneSubtitleTransition'

type Stage =
  | 'opening'
  | 'tutorialBriefing'
  | 'mission1'
  | 'afterMission1'
  | 'mission2'
  | 'afterMission2'
  | 'freeRoam'
  | 'hospitalBriefing'
  | 'hospitalMission'
  | 'nightTransition'
  | 'nightIntro'
  | 'nightPaper'

type ChatSpeaker = keyof typeof CHAT_SCRIPTS

const STAGE_SCRIPTS: Partial<Record<Stage, Script>> = {
  opening: OPENING,
  tutorialBriefing: TUTORIAL_BRIEFING,
  afterMission1: AFTER_MISSION_1,
  afterMission2: AFTER_MISSION_2,
  freeRoam: undefined,
  hospitalBriefing: HOSPITAL_BRIEFING,
  nightIntro: NIGHT_INTRO,
}

const FIRE_STAGES: Stage[] = ['mission1', 'mission2', 'hospitalMission']

interface PrologueSceneProps {
  onComplete: () => void
  onExitToTitle: () => void
  onOpenSettings: () => void
  initialStageOverride?: Stage
  canSkip?: boolean
}

export function PrologueScene({
  onComplete,
  onExitToTitle,
  onOpenSettings,
  initialStageOverride,
  canSkip = false,
}: PrologueSceneProps) {
  const { save, setProgress, updateSettings } = useGameSave()
  const initialStage = useMemo<Stage>(() => {
    if (initialStageOverride) return initialStageOverride
    const checkpoint = save.progress?.checkpoint
    if (checkpoint === 'prologue_mission1') return 'mission1'
    if (checkpoint === 'prologue_after_mission1') return 'afterMission1'
    if (checkpoint === 'prologue_mission2') return 'mission2'
    if (checkpoint === 'prologue_after_mission2') return 'afterMission2'
    if (checkpoint === 'prologue_hospital_briefing') return 'hospitalBriefing'
    if (checkpoint === 'prologue_hospital_mission') return 'hospitalMission'
    if (checkpoint === 'prologue_night_intro') return 'nightIntro'
    if (checkpoint === 'freeroam') return 'freeRoam'
    if (checkpoint === 'hospital_ready') return 'hospitalMission'
    if (checkpoint === 'newspaper' || checkpoint === 'completed') return 'nightPaper'
    return 'opening'
  }, [initialStageOverride])
  const [stage, setStage] = useState<Stage>(initialStage)
  const [stageVisible, setStageVisible] = useState(initialStage !== 'opening')
  const [fileRackOpen, setFileRackOpen] = useState(false)
  const [openDoc, setOpenDoc] = useState<PaperDoc | null>(null)
  const [dailyPaperOpen, setDailyPaperOpen] = useState(false)
  const [dailyPaperRead, setDailyPaperRead] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [chatId, setChatId] = useState<ChatSpeaker | null>(null)
  const [talkedTo, setTalkedTo] = useState<Set<SpeakerId>>(() => new Set())
  const [interceptOpen, setInterceptOpen] = useState(false)
  const [interceptDone, setInterceptDone] = useState(false)
  const [currentSpeaker, setCurrentSpeaker] = useState<SpeakerId | null>(null)
  const fileHintSeen = save.progress?.flags.fileHintSeen === true

  const isFireStage = FIRE_STAGES.includes(stage)
  const script = STAGE_SCRIPTS[stage]
  const dialogueActive =
    !fileRackOpen && !openDoc && !dailyPaperOpen && !menuOpen && !chatId && !interceptOpen

  const saveCheckpoint = useCallback(
    async (checkpoint: Checkpoint) => {
      const flags = save.progress?.flags ?? {
        goodwill: 0,
        mariaSaved: false,
        hasPistol: false,
        luciaReported: false,
        mariaFate: 'unknown',
        chapter4FiredBoth: false,
      }
      await setProgress({ checkpoint, flags: { ...flags }, completed: checkpoint === 'completed' })
    },
    [save.progress?.flags, setProgress],
  )

  useEffect(() => {
    audio.stopAmbience('hum')
    audio.stopAmbience('wind')
  }, [])

  useEffect(() => {
    if (stage === 'nightIntro' || stage === 'nightPaper') {
      audio.playBgm('sad', { level: 0.68 })
      return
    }
    if (stage === 'hospitalBriefing' || stage === 'hospitalMission') {
      audio.playBgm('city', { level: 0.44 })
      return
    }
    audio.playBgm('depot', { level: 0.46 })
  }, [stage])

  const handleMainLine = useCallback(
    (line: ScriptLine) => {
      setCurrentSpeaker(line.speaker)
      if (line.revealStage && !stageVisible) {
        setStageVisible(true)
        audio.playSfx('lamp', { volume: 0.45 })
      }
    },
    [stageVisible],
  )

  const handleSkip = () => {
    if (stage === 'opening' || stage === 'tutorialBriefing') {
      void saveCheckpoint('prologue_mission1')
      setStage('mission1')
      return
    }
    if (stage === 'afterMission1') {
      void saveCheckpoint('prologue_mission2')
      setStage('mission2')
      return
    }
    if (stage === 'afterMission2') {
      void saveCheckpoint('freeroam')
      setStage('freeRoam')
      return
    }
    if (stage === 'hospitalBriefing') {
      void saveCheckpoint('hospital_ready')
      setStage('hospitalMission')
      return
    }
    if (stage === 'nightIntro') {
      void saveCheckpoint('newspaper')
      setStage('nightPaper')
    }
  }

  const handleDialogueComplete = () => {
    setCurrentSpeaker(null)
    switch (stage) {
      case 'opening':
        setStage('tutorialBriefing')
        break
      case 'tutorialBriefing':
        void saveCheckpoint('prologue_mission1')
        setStage('mission1')
        break
      case 'afterMission1':
        void saveCheckpoint('prologue_mission2')
        setStage('mission2')
        break
      case 'afterMission2':
        void saveCheckpoint('freeroam')
        setStage('freeRoam')
        break
      case 'hospitalBriefing':
        void saveCheckpoint('prologue_hospital_mission')
        setStage('hospitalMission')
        break
      case 'nightIntro':
        void saveCheckpoint('newspaper')
        setStage('nightPaper')
        break
      default:
        break
    }
  }

  const handleHospitalLine = (line: ScriptLine) => {
    setCurrentSpeaker(line.speaker)
    if (line.text.includes('指挥部，这里是铁巢')) {
      audio.telephoneCall()
    }
  }

  const handleInterceptComplete = () => {
    setInterceptOpen(false)
    setInterceptDone(true)
    setCurrentSpeaker(null)
  }

  const openChat = (id: SpeakerId) => {
    if (stage !== 'freeRoam') return
    if (!(id in CHAT_SCRIPTS)) return
    setChatId(id as ChatSpeaker)
  }

  const handleChatComplete = () => {
    if (chatId) {
      setTalkedTo((current) => {
        const next = new Set(current)
        next.add(chatId)
        return next
      })
    }
    setCurrentSpeaker(null)
    setChatId(null)
  }

  const availableDocs = useMemo(() => {
    const docs: PaperDoc[] = [TRAINING_ORDER, ASSIGNMENT_LETTER]
    if (stage === 'freeRoam' || stage === 'hospitalMission') {
      docs.push(
        observationTelegram(MISSIONS.training1),
        observationTelegram(MISSIONS.training2),
      )
    }
    if (stage === 'freeRoam') {
      docs.push(DAILY_PAPER_ITEM)
    }
    if (stage === 'hospitalMission') {
      docs.push(
        HOSPITAL_ORDER,
        observationTelegram(MISSIONS.hospital),
        COORDINATE_REPLY,
      )
    }
    return docs
  }, [stage])

  const handleDocSelect = (doc: PaperDoc) => {
    setFileRackOpen(false)
    if (doc.newspaperId === 'daily') {
      setDailyPaperOpen(true)
      return
    }
    setOpenDoc(doc)
  }

  const handleDailyPaperClose = () => {
    setDailyPaperOpen(false)
    setDailyPaperRead(true)
  }

  const handleWaitForOrders = () => {
    if (!dailyPaperRead) return
    void saveCheckpoint('prologue_hospital_briefing')
    setStage('hospitalBriefing')
    audio.playSfx('telegraph', { volume: 0.65, duration: 2.5 })
  }

  const handleNightPaperClose = async () => {
    const flags = save.progress?.flags ?? {
      goodwill: 0,
      mariaSaved: false,
      hasPistol: false,
      luciaReported: false,
      mariaFate: 'unknown',
      chapter4FiredBoth: false,
    }
    await setProgress({ checkpoint: 'chapter1', flags: { ...flags }, completed: false })
    onComplete()
  }

  const mute = () => updateSettings({ muted: !save.settings.muted })

  if (stage === 'nightTransition') {
    return <SceneSubtitleTransition text="当天夜里" onDone={() => setStage('nightIntro')} />
  }

  return (
    <section className="prologue-scene scene-root">
      <div className="prologue-backdrop with-art" aria-hidden="true">
        <div className="prologue-bg-art">
          <img
            className={stage === 'freeRoam' ? 'is-art-idle' : 'is-art-active'}
            src={bgTurret}
            alt=""
            draggable={false}
          />
          <img
            className={stage === 'freeRoam' ? 'is-art-active' : 'is-art-idle'}
            src={bgCorridor}
            alt=""
            draggable={false}
          />
        </div>
      </div>
      <div className="prologue-corridor" aria-hidden="true" />
      {!isFireStage ? (
        <>
          <div className="scene-shade soft" />
          <div className="lamp-glow" />
          <div className="vignette" />
        </>
      ) : null}
      <div className={`prologue-black ${stageVisible ? 'is-off' : ''}`} aria-hidden="true" />

      {stageVisible && !isFireStage ? (
        <header className="top-bar prologue-top">
          <div className="chapter-label">
            <strong>序章</strong>
            <span>校射</span>
            <span className="prologue-location">铁巢 · 石桥镇外</span>
          </div>
          <div className="top-actions prologue-top-actions">
            {canSkip && script ? (
              <button type="button" className="btn btn-small chapter-skip-btn" onClick={handleSkip}>
                跳过对话 →
              </button>
            ) : null}
            <button
              type="button"
              className="btn btn-small prologue-file-btn"
              onClick={() => {
                setFileRackOpen(true)
                if (fileHintSeen) return
                const currentFlags = save.progress?.flags ?? {
                  goodwill: 0,
                  mariaSaved: false,
                  hasPistol: false,
                  luciaReported: false,
                  mariaFate: 'unknown' as const,
                  chapter4FiredBoth: false,
                }
                void setProgress({
                  checkpoint: save.progress?.checkpoint ?? 'freeroam',
                  flags: { ...currentFlags, fileHintSeen: true },
                  completed: save.progress?.completed ?? false,
                })
              }}
            >
              <FileIcon width={13} height={13} />
              <span>文件</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={mute}
              aria-label={save.settings.muted ? '声音：关' : '声音：开'}
              title={save.settings.muted ? '声音：关' : '声音：开'}
            >
              {save.settings.muted ? <SpeakerOffIcon /> : <SpeakerOnIcon />}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="菜单"
              title="菜单"
            >
              <MenuIcon />
            </button>
          </div>
        </header>
      ) : null}

      {stage === 'freeRoam' && !fileHintSeen ? (
        <div className="file-tutorial-hint">
          右上角「文件」可以查看报纸和档案
        </div>
      ) : null}

      {stage === 'freeRoam' ? (
        <>
          <aside className="objective-card">
            <div className="objective-kicker">FREE TIME / 自由活动</div>
            <div className="objective-title">等下一封电传</div>
            <ul className="objective-list">
              <li className={dailyPaperRead ? 'done' : ''}>读一读今天的报纸</li>
              <li>和炮组聊聊（可选）</li>
            </ul>
          </aside>
          <div className="free-roam-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleWaitForOrders}
              disabled={!dailyPaperRead}
              title={dailyPaperRead ? '等待新的射击命令' : '先读今天的报纸'}
            >
              等待新命令
            </button>
            <span className="free-roam-note">
              {dailyPaperRead ? '电传机随时会响' : '先看今天的报纸'}
            </span>
          </div>
        </>
      ) : null}

      {!isFireStage && stageVisible && !script && !interceptOpen && !chatId ? (
        <CharacterStrip
          layout="vertical"
          activeSpeaker={currentSpeaker}
          talkedTo={talkedTo}
          onSelect={stage === 'freeRoam' ? openChat : undefined}
          disabled={stage !== 'freeRoam'}
        />
      ) : null}

      {stage === 'mission1' ? (
        <FireControl
          key={MISSIONS.training1.id}
          mission={MISSIONS.training1}
          allowMiss={false}
          showCoach
          autoSelectAmmo
          onFire={() => {
            void saveCheckpoint('prologue_after_mission1').then(() => setStage('afterMission1'))
          }}
        />
      ) : null}
      {stage === 'mission2' ? (
        <FireControl
          key={MISSIONS.training2.id}
          mission={MISSIONS.training2}
          allowMiss
          showCoach
          autoSelectAmmo
          onExitToTitle={onExitToTitle}
          onFire={() => {
            void saveCheckpoint('prologue_after_mission2').then(() => setStage('afterMission2'))
          }}
        />
      ) : null}
      {stage === 'hospitalMission' ? (
        <FireControl
          key={MISSIONS.hospital.id}
          mission={MISSIONS.hospital}
          allowMiss
          showCoach
          autoSelectAmmo
          interceptDone={interceptDone}
          onIntercept={() => setInterceptOpen(true)}
          onExitToTitle={onExitToTitle}
          onFire={() => {
            void saveCheckpoint('prologue_night_intro').then(() => setStage('nightTransition'))
          }}
        />
      ) : null}

      {script ? (
        <DialogueBox
          key={stage}
          script={script}
          active={dialogueActive}
          onLine={handleMainLine}
          onComplete={handleDialogueComplete}
        />
      ) : null}

      {interceptOpen ? (
        <DialogueBox
          key="hospital-intercept"
          script={HOSPITAL_INTERCEPT}
          variant="overlay"
          active
          onLine={handleHospitalLine}
          onComplete={handleInterceptComplete}
        />
      ) : null}

      {chatId ? (
        <DialogueBox
          key={`chat-${chatId}`}
          script={CHAT_SCRIPTS[chatId]}
          variant="chat"
          active
          onLine={(line) => setCurrentSpeaker(line.speaker)}
          onComplete={handleChatComplete}
        />
      ) : null}

      <FileRack
        docs={availableDocs}
        open={fileRackOpen}
        onClose={() => setFileRackOpen(false)}
        onSelect={handleDocSelect}
      />

      {openDoc ? (
        <PaperReadOverlay doc={openDoc} onClose={() => setOpenDoc(null)} />
      ) : null}

      {dailyPaperOpen ? (
        <NewspaperView paper={DAILY_PAPER} onClose={handleDailyPaperClose} />
      ) : null}

      {stage === 'nightPaper' ? (
        <NewspaperView paper={NIGHT_PAPER} onClose={() => void handleNightPaperClose()} />
      ) : null}

      <Modal
        open={menuOpen}
        title="暂停"
        subtitle="序章 · 校射"
        onClose={() => setMenuOpen(false)}
      >
        <div className="pause-list">
          <button type="button" className="btn" onClick={() => setMenuOpen(false)}>
            继续
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setMenuOpen(false)
              onOpenSettings()
            }}
          >
            设置
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setMenuOpen(false)
              onExitToTitle()
            }}
          >
            返回标题
          </button>
        </div>
        <p className="modal-copy muted">
          当前检查点会保留。返回标题后可以从最近的检查点继续。
        </p>
      </Modal>
    </section>
  )
}
