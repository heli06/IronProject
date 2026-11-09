import { useCallback, useEffect, useMemo, useState } from 'react'
import { audio } from '../game/audio'
import { useGameSave } from '../game/SaveContext'
import { DEFAULT_FLAGS } from '../game/save'
import type { Checkpoint, StoryFlags } from '../game/types'
import {
  CHAPTER2_AFTER_SHIP1,
  CHAPTER2_BRIEFING,
  CHAPTER2_CARLOS_CHAT,
  CHAPTER2_DISTRESS,
  CHAPTER2_EMILIO_CHAT,
  CHAPTER2_LUCIA_COVER,
  CHAPTER2_LUCIA_INJURED,
  CHAPTER2_LUCIA_KILLED,
  CHAPTER2_LUCIA_TRUTH,
} from '../content/chapter2'
import { MISSIONS } from '../content/missions'
import { STRAIT_MAP } from '../content/map'
import {
  ST_ANTON_AFTERMATH_PAPER,
  STRAIT_INCIDENT_PAPER,
} from '../content/newspapers'
import { DialogueBox } from '../components/DialogueBox'
import { FireControl } from '../components/FireControl'
import { NewspaperView } from '../components/PaperView'
import bgTurret from '../../assets/images/bg-turret.webp'

type Stage =
  | 'title'
  | 'briefing'
  | 'freeRoam'
  | 'mission1'
  | 'afterShip1'
  | 'mission2'
  | 'distress'
  | 'lucia'
  | 'choice'
  | 'truth'
  | 'cover'
  | 'paper'
  | 'done'

type ChatId = 'carlos' | 'emilio'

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
}

export function Chapter2Scene({ onComplete, onExitToTitle }: Chapter2SceneProps) {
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
        return 'lucia'
      case 'chapter2_done':
        return 'done'
      default:
        return 'title'
    }
  }, [])
  const [stage, setStage] = useState<Stage>(initialStage)
  const [paperOpen, setPaperOpen] = useState(false)
  const [chat, setChat] = useState<ChatId | null>(null)
  const flags = save.progress?.flags ?? DEFAULT_FLAGS
  const luciaScript = flags.mariaFate === 'killed' ? CHAPTER2_LUCIA_KILLED : CHAPTER2_LUCIA_INJURED
  const script = stage === 'lucia' ? luciaScript : SCRIPTS[stage as keyof typeof SCRIPTS]

  useEffect(() => {
    audio.startAmbience('hum')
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
        setStage('lucia')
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

  const handleChatComplete = () => {
    if (chat === 'emilio') {
      audio.playFolkInterlude()
    }
    setChat(null)
  }

  const choose = async (truth: boolean) => {
    const nextFlags: StoryFlags = {
      ...flags,
      goodwill: flags.goodwill + (truth ? 1 : -1),
    }
    await saveChapter('chapter2_lucia', nextFlags)
    setStage(truth ? 'truth' : 'cover')
  }

  const handlePaperClose = async () => {
    await saveChapter('chapter2_done')
    setStage('done')
  }

  if (stage === 'title') {
    return (
      <section className="ending-card scene-root chapter2-card">
        <div className="ending-kicker">CHAPTER 02 / THE STRAIT</div>
        <div className="ending-title">第2章 · 海峡</div>
        <div className="ending-rule" />
        <div className="ending-sub">王历四十七年 · 九月十五日</div>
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
          返回标题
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
            <span className="prologue-location">王历四十七年 · 九月十五日</span>
          </div>
          <div className="top-actions prologue-top-actions">
            <button type="button" className="btn btn-small" onClick={onExitToTitle}>
              返回标题
            </button>
          </div>
        </header>

        {!paperOpen && !chat ? (
          <div className="chapter2-free-panel">
            <div className="chapter2-free-kicker">FREE TIME / 11:08 之前</div>
            <h2>自由活动</h2>
            <p>距离 11:08 还有一个小时。可以看报纸，也可以和炮组的人聊聊。</p>
            <div className="chapter2-free-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setPaperOpen(true)}>
                读当日报纸
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setChat('carlos')}>
                和卡洛斯谈谈
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setChat('emilio')}>
                和埃米利奥谈谈
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  await saveChapter('chapter2_ship1')
                  setStage('mission1')
                }}
              >
                继续
              </button>
            </div>
          </div>
        ) : null}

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
            script={chat === 'carlos' ? CHAPTER2_CARLOS_CHAT : CHAPTER2_EMILIO_CHAT}
            variant="chat"
            active
            onComplete={handleChatComplete}
            nameOverrides={{ alvaro: { role: '上尉 / 炮长' } }}
          />
        ) : null}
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
          <span className="prologue-location">王历四十七年 · 九月十五日</span>
        </div>
        <div className="top-actions prologue-top-actions">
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
