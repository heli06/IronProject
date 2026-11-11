import { useCallback, useEffect, useState } from 'react'
import { audio } from '../game/audio'
import { DialogueHistoryButton } from '../game/DialogueHistory'
import { useGameSave } from '../game/SaveContext'
import { DEFAULT_FLAGS } from '../game/save'
import type { AmmoCode } from '../content/missions'
import type { Checkpoint, SpeakerId, StoryFlags } from '../game/types'
import {
  CHAPTER5_AFTER_BATTERY,
  CHAPTER5_AFTER_CLEANING,
  CHAPTER5_ALVARO_CHAT,
  CHAPTER5_BETWEEN_TARGETS,
  CHAPTER5_BORE_CHECK,
  CHAPTER5_BRIEFING,
  CHAPTER5_COUNTER_BRIEF,
  CHAPTER5_EMILIO_CHAT,
  CHAPTER5_LUCIA_CHAT,
  CHAPTER5_LUCIA_MARIA_CHAT,
  CHAPTER5_LUCIA_MARIA_NEUTRAL_CHAT,
  CHAPTER5_LUCIA_NEUTRAL_CHAT,
} from '../content/chapter5'
import { MISSIONS } from '../content/missions'
import { MOUNTAIN_MAP } from '../content/map'
import { CHAPTER5_PAPER_ITEM, type PaperDoc } from '../content/files'
import { CHAPTER5_PAPER } from '../content/newspapers'
import { CharacterStrip } from '../components/CharacterStrip'
import { DialogueBox } from '../components/DialogueBox'
import { FileRack } from '../components/FileRack'
import { FireControl } from '../components/FireControl'
import { NewspaperView } from '../components/PaperView'
import { SceneSubtitleTransition } from '../components/SceneSubtitleTransition'
import { PauseMenuButton, SoundToggleButton } from '../components/TopBarControls'
import { FileIcon } from '../components/Icons'
import bgTurret from '../../assets/images/bg-turret.webp'

type Stage =
  | 'title'
  | 'briefing'
  | 'openingFire'
  | 'boreCheck'
  | 'cleaning'
  | 'afterCleaning'
  | 'fortress'
  | 'betweenTargets'
  | 'tunnel'
  | 'counterBrief'
  | 'counterattack'
  | 'afterBatteryTransition'
  | 'afterBattery'
  | 'freeRoam'
  | 'done'

type ChatId = 'alvaro' | 'emilio' | 'lucia'

const CHAPTER5_CHAT_SCRIPTS = {
  alvaro: CHAPTER5_ALVARO_CHAT,
  emilio: CHAPTER5_EMILIO_CHAT,
  lucia: CHAPTER5_LUCIA_CHAT,
  luciaMaria: CHAPTER5_LUCIA_MARIA_CHAT,
  luciaNeutral: CHAPTER5_LUCIA_NEUTRAL_CHAT,
  luciaMariaNeutral: CHAPTER5_LUCIA_MARIA_NEUTRAL_CHAT,
} as const

type Chapter5ChatId = keyof typeof CHAPTER5_CHAT_SCRIPTS

const SCRIPTS = {
  briefing: CHAPTER5_BRIEFING,
  boreCheck: CHAPTER5_BORE_CHECK,
  afterCleaning: CHAPTER5_AFTER_CLEANING,
  betweenTargets: CHAPTER5_BETWEEN_TARGETS,
  counterBrief: CHAPTER5_COUNTER_BRIEF,
  afterBattery: CHAPTER5_AFTER_BATTERY,
}

interface Chapter5SceneProps {
  onComplete: () => void
  onExitToTitle: () => void
  onOpenSettings: () => void
  canSkip?: boolean
}

export function Chapter5Scene({
  onComplete,
  onExitToTitle,
  onOpenSettings,
  canSkip = false,
}: Chapter5SceneProps) {
  const { save, setProgress } = useGameSave()
  const initialStage = (() => {
    switch (save.progress?.checkpoint) {
      case 'chapter5_briefing':
        return 'briefing'
      case 'chapter5_opening':
        return 'openingFire'
      case 'chapter5_bore':
        return 'boreCheck'
      case 'chapter5_cleaning':
        return 'cleaning'
      case 'chapter5_fortress':
        return 'afterCleaning'
      case 'chapter5_tunnel':
        return 'betweenTargets'
      case 'chapter5_counter':
        return 'counterBrief'
      case 'chapter5_after_battery':
        return 'afterBattery'
      case 'chapter5_free':
        return 'freeRoam'
      case 'chapter5_done':
        return 'done'
      default:
        return 'title'
    }
  })()
  const [stage, setStage] = useState<Stage>(initialStage)
  const [ammo, setAmmo] = useState<AmmoCode>('HE')
  const [chat, setChat] = useState<ChatId | null>(null)
  const [talkedTo, setTalkedTo] = useState<Set<SpeakerId>>(() => new Set())
  const [currentSpeaker, setCurrentSpeaker] = useState<SpeakerId | null>(null)
  const [fileRackOpen, setFileRackOpen] = useState(false)
  const [paperOpen, setPaperOpen] = useState(false)
  const flags = save.progress?.flags ?? DEFAULT_FLAGS
  const script = SCRIPTS[stage as keyof typeof SCRIPTS]
  const canFullUprising = flags.goodwill >= 3 && !flags.luciaReported
  const mariaAlive = flags.mariaSaved || flags.mariaFate === 'injured'
  const luciaChatId: Chapter5ChatId = flags.luciaReported
    ? 'luciaNeutral'
    : canFullUprising
      ? mariaAlive
        ? 'luciaMaria'
        : 'lucia'
      : mariaAlive
        ? 'luciaMariaNeutral'
        : 'luciaNeutral'
  const chatIds: SpeakerId[] = flags.luciaReported
    ? ['alvaro', 'emilio']
    : ['alvaro', 'emilio', 'lucia']
  const chatScript = chat
    ? chat === 'lucia'
      ? CHAPTER5_CHAT_SCRIPTS[luciaChatId]
      : CHAPTER5_CHAT_SCRIPTS[chat]
    : null

  useEffect(() => {
    audio.stopAmbience('hum')
    const battle =
      stage === 'openingFire' ||
      stage === 'fortress' ||
      stage === 'tunnel' ||
      stage === 'counterattack'
    audio.playBgm(battle ? 'battle' : 'depot', { level: battle ? 0.42 : 0.4 })
  }, [stage])

  const saveChapter = useCallback(
    async (checkpoint: Checkpoint, nextFlags: StoryFlags = flags) => {
      await setProgress({ checkpoint, flags: { ...nextFlags }, completed: false })
    },
    [flags, setProgress],
  )

  const handleDialogueComplete = () => {
    switch (stage) {
      case 'briefing':
        void saveChapter('chapter5_opening')
        setStage('openingFire')
        break
      case 'boreCheck':
        void saveChapter('chapter5_cleaning')
        setStage('cleaning')
        break
      case 'afterCleaning':
        void saveChapter('chapter5_fortress')
        setStage('fortress')
        break
      case 'betweenTargets':
        void saveChapter('chapter5_tunnel')
        setStage('tunnel')
        break
      case 'counterBrief':
        void saveChapter('chapter5_counter')
        setStage('counterattack')
        break
      case 'afterBattery':
        void saveChapter('chapter5_free')
        setStage('freeRoam')
        break
      default:
        break
    }
  }

  const handleSkip = () => {
    if (stage === 'briefing') {
      void saveChapter('chapter5_opening')
      setStage('openingFire')
      return
    }
    if (stage === 'boreCheck') {
      void saveChapter('chapter5_cleaning')
      setStage('cleaning')
      return
    }
    if (stage === 'afterCleaning') {
      void saveChapter('chapter5_fortress')
      setStage('fortress')
      return
    }
    if (stage === 'betweenTargets') {
      void saveChapter('chapter5_tunnel')
      setStage('tunnel')
      return
    }
    if (stage === 'counterBrief') {
      void saveChapter('chapter5_counter')
      setStage('counterattack')
      return
    }
    if (stage === 'afterBattery') {
      void saveChapter('chapter5_free')
      setStage('freeRoam')
    }
  }

  const openChat = (id: SpeakerId) => {
    if (stage !== 'freeRoam' || !(id in CHAPTER5_CHAT_SCRIPTS)) return
    if (id === 'lucia' && flags.luciaReported) return
    setCurrentSpeaker(null)
    setChat(id as ChatId)
  }

  const handleDocSelect = (doc: PaperDoc) => {
    setFileRackOpen(false)
    if (doc.newspaperId === 'chapter5') setPaperOpen(true)
  }

  const handleChatComplete = () => {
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

  if (stage === 'title') {
    return (
      <section className="ending-card scene-root chapter5-card">
        <div className="ending-kicker">CHAPTER 05 / BREAKTHROUGH</div>
        <div className="ending-title">第5章 · 攻坚</div>
        <div className="ending-rule" />
        <div className="ending-sub">王历四十七年 · 十月四日</div>
        <div className="ending-sub">圣安东外围 · 铁巢炮组</div>
        <button type="button" className="btn btn-primary" onClick={() => setStage('briefing')}>
          开始
        </button>
      </section>
    )
  }

  if (stage === 'done') {
    return (
      <section className="ending-card scene-root chapter5-card">
        <div className="ending-kicker">CHAPTER 05 / BREAKTHROUGH</div>
        <div className="ending-title">第5章 · 攻坚</div>
        <div className="ending-rule" />
        <div className="ending-sub">完</div>
        <button type="button" className="btn btn-primary" onClick={onComplete}>
          进入第6章
        </button>
      </section>
    )
  }

  if (stage === 'openingFire') {
    return (
      <FireControl
        key={MISSIONS.chapter5Opening.id}
        mission={MISSIONS.chapter5Opening}
        mapData={MOUNTAIN_MAP}
        allowMiss
        initialAmmo={ammo}
        onAmmoChange={setAmmo}
        onExitToTitle={onExitToTitle}
        onFire={() => {
          void saveChapter('chapter5_bore')
          setStage('boreCheck')
        }}
      />
    )
  }

  if (stage === 'fortress') {
    return (
      <FireControl
        key={MISSIONS.chapter5Fortress.id}
        mission={MISSIONS.chapter5Fortress}
        mapData={MOUNTAIN_MAP}
        allowMiss
        initialAmmo={ammo}
        onAmmoChange={setAmmo}
        onExitToTitle={onExitToTitle}
        onFire={() => {
          void saveChapter('chapter5_tunnel')
          setStage('betweenTargets')
        }}
      />
    )
  }

  if (stage === 'tunnel') {
    return (
      <FireControl
        key={MISSIONS.chapter5Tunnel.id}
        mission={MISSIONS.chapter5Tunnel}
        mapData={MOUNTAIN_MAP}
        allowMiss
        initialAmmo={ammo}
        onAmmoChange={setAmmo}
        onExitToTitle={onExitToTitle}
        onFire={() => {
          void saveChapter('chapter5_counter')
          setStage('counterBrief')
        }}
      />
    )
  }

  if (stage === 'counterattack') {
    return (
      <FireControl
        key={MISSIONS.chapter5Counterattack.id}
        mission={MISSIONS.chapter5Counterattack}
        mapData={MOUNTAIN_MAP}
        allowMiss
        initialAmmo={ammo}
        onAmmoChange={setAmmo}
        onExitToTitle={onExitToTitle}
        onFire={() => {
          void saveChapter('chapter5_after_battery').then(() => setStage('afterBatteryTransition'))
        }}
      />
    )
  }

  if (stage === 'afterBatteryTransition') {
    return <SceneSubtitleTransition text="炮击之后" onDone={() => setStage('afterBattery')} />
  }

  if (stage === 'cleaning') {
    return <SceneSubtitleTransition text="炮膛清理完毕" onDone={() => setStage('afterCleaning')} />
  }

  if (stage === 'freeRoam') {
    return (
      <section className="chapter5-scene scene-root">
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
            <strong>第5章</strong>
            <span>攻坚</span>
            <span className="prologue-location">王历四十七年 · 十月四日</span>
          </div>
          <div className="top-actions prologue-top-actions">
            <DialogueHistoryButton />
            <button
              type="button"
              className="btn btn-small prologue-file-btn"
              onClick={() => setFileRackOpen(true)}
            >
              <FileIcon width={13} height={13} />
              <span>文件</span>
            </button>
            <SoundToggleButton />
            <PauseMenuButton
              onOpenSettings={onOpenSettings}
              onExitToTitle={onExitToTitle}
              subtitle="第5章 · 攻坚"
            />
          </div>
        </header>

        <aside className="objective-card">
          <div className="objective-kicker">FREE TIME / 任务结束</div>
          <div className="objective-title">今天的战斗结束了</div>
          <ul className="objective-list">
            <li>读一读今天的报纸</li>
            <li>和炮组聊聊</li>
            <li>
              {flags.luciaReported
                ? '露西亚已被调离炮组'
                : canFullUprising
                  ? '露西亚似乎有话要说'
                  : '补给已经送到'}
            </li>
          </ul>
        </aside>

        <CharacterStrip
          layout="vertical"
          ids={chatIds}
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
              await saveChapter('chapter5_done')
              setStage('done')
            }}
          >
            结束自由活动
          </button>
          <span className="free-roam-note">
            {flags.luciaReported ? '露西亚已经不在炮组' : '炮塔里还剩几个人'}
          </span>
        </div>

        <FileRack
          docs={[CHAPTER5_PAPER_ITEM]}
          open={fileRackOpen}
          onClose={() => setFileRackOpen(false)}
          onSelect={handleDocSelect}
        />

        {paperOpen ? (
          <NewspaperView
            paper={CHAPTER5_PAPER}
            onClose={() => setPaperOpen(false)}
            closeLabel="放下报纸"
          />
        ) : null}

        {chatScript ? (
          <DialogueBox
            key={`ch5-chat-${chat}`}
            script={chatScript}
            variant="chat"
            active
            onLine={(line) => setCurrentSpeaker(line.speaker)}
            onComplete={handleChatComplete}
            nameOverrides={{ alvaro: { shortName: '上尉', role: '炮长' } }}
          />
        ) : null}
      </section>
    )
  }

  return (
    <section className="chapter5-scene scene-root">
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
          <strong>第5章</strong>
          <span>攻坚</span>
          <span className="prologue-location">王历四十七年 · 十月四日</span>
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
            subtitle="第5章 · 攻坚"
          />
        </div>
      </header>

      {script ? (
        <DialogueBox
          key={stage}
          script={script}
          onComplete={handleDialogueComplete}
          nameOverrides={{ alvaro: { shortName: '上尉', role: '炮长' } }}
        />
      ) : null}
    </section>
  )
}
