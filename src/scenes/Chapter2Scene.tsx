import { useCallback, useEffect, useMemo, useState } from 'react'
import { audio } from '../game/audio'
import { useGameSave } from '../game/SaveContext'
import { DEFAULT_FLAGS } from '../game/save'
import type { Checkpoint, SpeakerId, StoryFlags } from '../game/types'
import {
  CHAPTER2_AFTER_SHIP1,
  CHAPTER2_ALVARO_CHAT,
  CHAPTER2_BRIEFING,
  CHAPTER2_CARLOS_CHAT,
  CHAPTER2_DISTRESS,
  CHAPTER2_EMILIO_CHAT,
  CHAPTER2_LUCIA_COVER,
  CHAPTER2_LUCIA_INJURED,
  CHAPTER2_LUCIA_KILLED,
  CHAPTER2_LUCIA_TRUTH,
} from '../content/chapter2'
import { CHAPTER2_AFTERMATH_PAPER_ITEM, type PaperDoc } from '../content/files'
import { MISSIONS } from '../content/missions'
import { STRAIT_MAP } from '../content/map'
import {
  ST_ANTON_AFTERMATH_PAPER,
  STRAIT_INCIDENT_PAPER,
} from '../content/newspapers'
import { CharacterStrip } from '../components/CharacterStrip'
import { DialogueBox } from '../components/DialogueBox'
import { FileRack } from '../components/FileRack'
import { FireControl } from '../components/FireControl'
import { Modal } from '../components/Modal'
import { NewspaperView } from '../components/PaperView'
import { SceneSubtitleTransition } from '../components/SceneSubtitleTransition'
import { FileIcon, PeopleIcon } from '../components/Icons'
import bgTurret from '../../assets/images/bg-turret.webp'

type Stage =
  | 'title'
  | 'briefing'
  | 'freeRoam'
  | 'mission1'
  | 'afterShip1'
  | 'mission2'
  | 'distress'
  | 'transition'
  | 'lucia'
  | 'choice'
  | 'truth'
  | 'cover'
  | 'paper'
  | 'done'

type ChatId = 'carlos' | 'alvaro' | 'emilio'

const CHAPTER2_CHAT_SCRIPTS = {
  carlos: CHAPTER2_CARLOS_CHAT,
  alvaro: CHAPTER2_ALVARO_CHAT,
  emilio: CHAPTER2_EMILIO_CHAT,
} as const

const CHAPTER2_CHAT_IDS: SpeakerId[] = ['alvaro', 'carlos', 'emilio']

const SCRIPTS = {
  briefing: CHAPTER2_BRIEFING,
  afterShip1: CHAPTER2_AFTER_SHIP1,
  distress: CHAPTER2_DISTRESS,
  truth: CHAPTER2_LUCIA_TRUTH,
  cover: CHAPTER2_LUCIA_COVER,
}

interface Chapter2SceneProps {
  onComplete: () => void
  onExitToTitle: () => void
  canSkip?: boolean
}

export function Chapter2Scene({
  onComplete,
  onExitToTitle,
  canSkip = false,
}: Chapter2SceneProps) {
  const { save, setProgress } = useGameSave()
  const initialStage = useMemo<Stage>(() => {
    switch (save.progress?.checkpoint) {
      case 'chapter2_free':
        return 'freeRoam'
      case 'chapter2_ship1':
        return 'mission1'
      case 'chapter2_after1':
        return 'afterShip1'
      case 'chapter2_ship2':
        return 'mission2'
      case 'chapter2_distress':
        return 'distress'
      case 'chapter2_lucia':
        return 'transition'
      case 'chapter2_done':
        return 'done'
      default:
        return 'title'
    }
  }, [])
  const [stage, setStage] = useState<Stage>(initialStage)
  const [fileRackOpen, setFileRackOpen] = useState(false)
  const [paperOpen, setPaperOpen] = useState(false)
  const [peopleOpen, setPeopleOpen] = useState(false)
  const [chat, setChat] = useState<ChatId | null>(null)
  const [talkedTo, setTalkedTo] = useState<Set<SpeakerId>>(() => new Set())
  const [currentSpeaker, setCurrentSpeaker] = useState<SpeakerId | null>(null)
  const flags = save.progress?.flags ?? DEFAULT_FLAGS
  const luciaScript = flags.mariaFate === 'killed' ? CHAPTER2_LUCIA_KILLED : CHAPTER2_LUCIA_INJURED
  const script = stage === 'lucia' ? luciaScript : SCRIPTS[stage as keyof typeof SCRIPTS]

  useEffect(() => {
    audio.stopAmbience('hum')
    audio.playSfx('hum', { duration: 1.6, volume: 0.05 })
    audio.playBgm('depot', { level: 0.44 })
  }, [])

  const saveChapter = useCallback(
    async (checkpoint: Checkpoint, nextFlags: StoryFlags = flags) => {
      await setProgress({ checkpoint, flags: { ...nextFlags }, completed: false })
    },
    [flags, setProgress],
  )

  const handleDialogueComplete = () => {
    switch (stage) {
      case 'briefing':
        void saveChapter('chapter2_free')
        setStage('freeRoam')
        break
      case 'afterShip1':
        void saveChapter('chapter2_ship2')
        setStage('mission2')
        break
      case 'distress':
        void saveChapter('chapter2_lucia')
        setStage('transition')
        break
      case 'lucia':
        setStage('choice')
        break
      case 'truth':
      case 'cover':
        setStage('paper')
        break
      default:
        break
    }
  }

  const openChat = (id: SpeakerId) => {
    if (stage !== 'freeRoam') return
    if (!(id in CHAPTER2_CHAT_SCRIPTS)) return
    setPeopleOpen(false)
    setCurrentSpeaker(null)
    setChat(id as ChatId)
  }

  const handleChatComplete = () => {
    if (chat === 'emilio') {
      audio.playFolkInterlude()
    }
    if (chat) {
      setTalkedTo((current) => {
        const next = new Set(current)
        next.add(chat)
        return next
      })
    }
    setCurrentSpeaker(null)
    setChat(null)
  }

  const handleDocSelect = (doc: PaperDoc) => {
    setFileRackOpen(false)
    if (doc.newspaperId === 'stAntonAftermath') {
      setPaperOpen(true)
    }
  }

  const choose = async (truth: boolean) => {
    const nextFlags: StoryFlags = {
      ...flags,
      goodwill: flags.goodwill + (truth ? 1 : 0),
      chapter2ToldTruth: truth,
    }
    await saveChapter('chapter2_lucia', nextFlags)
    setStage(truth ? 'truth' : 'cover')
  }

  const handlePaperClose = async () => {
    await saveChapter('chapter2_done')
    setStage('done')
  }

  const handleSkip = () => {
    if (stage === 'briefing') {
      void saveChapter('chapter2_free')
      setStage('freeRoam')
      return
    }
    if (stage === 'afterShip1') {
      void saveChapter('chapter2_ship2')
      setStage('mission2')
      return
    }
    if (stage === 'distress' || stage === 'lucia') {
      void saveChapter('chapter2_lucia')
      setStage('choice')
      return
    }
    if (stage === 'truth' || stage === 'cover') {
      setStage('paper')
    }
  }

  if (stage === 'title') {
    return (
      <section className="ending-card scene-root chapter2-card">
        <div className="ending-kicker">CHAPTER 02 / THE STRAIT</div>
        <div className="ending-title">第2章 · 海峡</div>
        <div className="ending-rule" />
        <div className="ending-sub">王历四十七年 · 九月二十二日</div>
        <div className="ending-sub">圣安东 · 海峡</div>
        <button type="button" className="btn btn-primary" onClick={() => setStage('briefing')}>
          开始
        </button>
      </section>
    )
  }

  if (stage === 'done') {
    return (
      <section className="ending-card scene-root chapter2-card">
        <div className="ending-kicker">CHAPTER 02 / THE STRAIT</div>
        <div className="ending-title">第2章 · 海峡</div>
        <div className="ending-rule" />
        <div className="ending-sub">完</div>
        <button type="button" className="btn btn-primary" onClick={onComplete}>
          进入第3章
        </button>
      </section>
    )
  }

  if (stage === 'mission1') {
    return (
      <FireControl
        key={MISSIONS.chapter2Ship1.id}
        mission={MISSIONS.chapter2Ship1}
        mapData={STRAIT_MAP}
        allowMiss
        onExitToTitle={onExitToTitle}
        onFire={async () => {
          await saveChapter('chapter2_after1')
          setStage('afterShip1')
        }}
      />
    )
  }

  if (stage === 'mission2') {
    return (
      <FireControl
        key={MISSIONS.chapter2Ship2.id}
        mission={MISSIONS.chapter2Ship2}
        mapData={STRAIT_MAP}
        allowMiss
        onExitToTitle={onExitToTitle}
        onFire={async () => {
          await saveChapter('chapter2_distress')
          setStage('distress')
        }}
      />
    )
  }

  if (stage === 'transition') {
    return <SceneSubtitleTransition text="当天更晚的时候" onDone={() => setStage('lucia')} />
  }

  if (stage === 'paper') {
    return <NewspaperView paper={STRAIT_INCIDENT_PAPER} onClose={handlePaperClose} closeLabel="放下报纸" />
  }

  if (stage === 'choice') {
    return (
      <section className="chapter2-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="chapter2-choice">
          <div className="chapter2-choice-card">
            <div className="chapter2-choice-kicker">REPLY / 露西亚</div>
            <h2>露西亚在等你的回答。</h2>
            <button type="button" className="btn btn-primary" onClick={() => choose(true)}>
              “是我们打的。”
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => choose(false)}>
              “报纸上怎么写，就是怎么写的。”
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'freeRoam') {
    return (
      <section className="chapter2-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="scene-shade soft" />
        <div className="lamp-glow" />
        <div className="vignette" />
        <header className="top-bar prologue-top">
          <div className="chapter-label">
            <strong>第2章</strong>
            <span>海峡</span>
            <span className="prologue-location">王历四十七年 · 九月二十二日</span>
          </div>
          <div className="top-actions prologue-top-actions">
            <button
              type="button"
              className="btn btn-small prologue-file-btn"
              onClick={() => setFileRackOpen(true)}
            >
              <FileIcon width={13} height={13} />
              <span>文件</span>
            </button>
            <button
              type="button"
              className="btn btn-small mobile-only"
              onClick={() => setPeopleOpen(true)}
            >
              <PeopleIcon width={13} height={13} />
              <span>人员</span>
            </button>
            <button type="button" className="btn btn-small" onClick={onExitToTitle}>
              返回标题
            </button>
          </div>
        </header>

        {!paperOpen && !chat ? (
          <>
            <aside className="objective-card">
              <div className="objective-kicker">FREE TIME / 11:08 之前</div>
              <div className="objective-title">等海峡的炮击命令</div>
              <ul className="objective-list">
                <li>读一读今天的报纸</li>
                <li>和炮组聊聊</li>
              </ul>
            </aside>
            <CharacterStrip
              layout="vertical"
              ids={CHAPTER2_CHAT_IDS}
              activeSpeaker={currentSpeaker}
              talkedTo={talkedTo}
              onSelect={openChat}
              nameOverrides={{ alvaro: { shortName: '上尉', role: '炮长' } }}
            />
            <div className="free-roam-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  await saveChapter('chapter2_ship1')
                  setStage('mission1')
                }}
              >
                等待 11:08
              </button>
              <span className="free-roam-note">距离炮击命令还有一小时</span>
            </div>
          </>
        ) : null}

        <FileRack
          docs={[CHAPTER2_AFTERMATH_PAPER_ITEM]}
          open={fileRackOpen}
          onClose={() => setFileRackOpen(false)}
          onSelect={handleDocSelect}
        />

        {paperOpen ? (
          <NewspaperView
            paper={ST_ANTON_AFTERMATH_PAPER}
            onClose={() => setPaperOpen(false)}
            closeLabel="放下报纸"
          />
        ) : null}

        {chat ? (
          <DialogueBox
            key={`ch2-chat-${chat}`}
            script={CHAPTER2_CHAT_SCRIPTS[chat]}
            variant="chat"
            active
            onLine={(line) => setCurrentSpeaker(line.speaker)}
            onComplete={handleChatComplete}
            nameOverrides={{ alvaro: { shortName: '上尉', role: '上尉 / 炮长' } }}
          />
        ) : null}

        <Modal
          open={peopleOpen}
          title="自由活动"
          subtitle="点一名角色交谈"
          onClose={() => setPeopleOpen(false)}
        >
          <CharacterStrip
            layout="horizontal"
            ids={CHAPTER2_CHAT_IDS}
            activeSpeaker={currentSpeaker}
            talkedTo={talkedTo}
            onSelect={openChat}
            nameOverrides={{ alvaro: { shortName: '上尉', role: '炮长' } }}
          />
          <p className="modal-copy muted">
            可以聊几句，也可以打开文件架看今天的报纸。
          </p>
        </Modal>
      </section>
    )
  }

  return (
    <section className="prologue-scene scene-root chapter2-scene">
      <div className="prologue-backdrop with-art" aria-hidden="true">
        <div className="prologue-bg-art">
          <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
        </div>
      </div>
      <div className="scene-shade soft" />
      <div className="lamp-glow" />
      <div className="vignette" />
      <header className="top-bar prologue-top">
        <div className="chapter-label">
          <strong>第2章</strong>
          <span>海峡</span>
          <span className="prologue-location">王历四十七年 · 九月二十二日</span>
        </div>
        <div className="top-actions prologue-top-actions">
          {canSkip && script ? (
            <button type="button" className="btn btn-small chapter-skip-btn" onClick={handleSkip}>
              跳过对话 →
            </button>
          ) : null}
          <button type="button" className="btn btn-small" onClick={onExitToTitle}>
            返回标题
          </button>
        </div>
      </header>

      {script ? (
        <DialogueBox
          key={stage}
          script={script}
          onComplete={handleDialogueComplete}
          nameOverrides={{ alvaro: { role: '上尉 / 炮长' } }}
        />
      ) : null}
    </section>
  )
}
