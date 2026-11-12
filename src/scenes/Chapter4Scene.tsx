import { useCallback, useEffect, useMemo, useState } from 'react'
import { audio } from '../game/audio'
import { DialogueHistoryButton } from '../game/DialogueHistory'
import { useGameSave } from '../game/SaveContext'
import { DEFAULT_FLAGS } from '../game/save'
import type { Checkpoint, SpeakerId, StoryFlags } from '../game/types'
import {
  CHAPTER4_AFTER_BATTLE,
  CHAPTER4_AFTER_ROUND1,
  CHAPTER4_ALVARO_CHAT,
  CHAPTER4_EMILIO_CHAT,
  CHAPTER4_INTRO,
  CHAPTER4_LEAFLET_HIDDEN,
  CHAPTER4_LEAFLET_INTRO,
  CHAPTER4_LEAFLET_REPORTED,
  CHAPTER4_LUCIA_CHAT,
  CHAPTER4_PROTEST,
  CHAPTER4_ROUND2_REPORT,
  CHAPTER4_AFTER_TEAR,
  CHAPTER4_TEAR_REQUEST,
  CHAPTER4_WEST_REPORT,
} from '../content/chapter4'
import {
  CHAPTER4_BOTH_PAPER_ITEM,
  CHAPTER4_CAREFUL_PAPER_ITEM,
  LEAFLET_DOC,
  type PaperDoc,
} from '../content/files'
import { MISSIONS } from '../content/missions'
import { ST_ANTON_MAP } from '../content/map'
import {
  CHAPTER4_BOTH_PAPER,
  CHAPTER4_CAREFUL_PAPER,
} from '../content/newspapers'
import { computePlotIntersections, missionPlots, type PlotMap } from '../game/plotting'
import type { Point } from '../game/geometry'
import type { ReconDraft } from '../game/types'
import { CharacterStrip } from '../components/CharacterStrip'
import { DialogueBox } from '../components/DialogueBox'
import { FileRack } from '../components/FileRack'
import { FireControl } from '../components/FireControl'
import { NewspaperView, PaperReadOverlay } from '../components/PaperView'
import { FileIcon } from '../components/Icons'
import { PauseMenuButton, SoundToggleButton } from '../components/TopBarControls'
import bgTurret from '../../assets/images/bg-turret.webp'

type Stage =
  | 'title'
  | 'intro'
  | 'round1'
  | 'after1'
  | 'round2Recon'
  | 'round2Report'
  | 'round2Choice'
  | 'protest'
  | 'west'
  | 'westD4'
  | 'westReport'
  | 'west2'
  | 'east'
  | 'confirmed'
  | 'tearRequest'
  | 'tearReport'
  | 'afterBattle'
  | 'freeRoam'
  | 'leafletIntro'
  | 'leafletDoc'
  | 'leafletChoice'
  | 'leafletHidden'
  | 'leafletReported'
  | 'done'

type ChatId = 'alvaro' | 'emilio' | 'lucia'

const CHAPTER4_CHAT_SCRIPTS = {
  alvaro: CHAPTER4_ALVARO_CHAT,
  emilio: CHAPTER4_EMILIO_CHAT,
  lucia: CHAPTER4_LUCIA_CHAT,
} as const

const CHAPTER4_CHAT_IDS: SpeakerId[] = ['alvaro', 'emilio', 'lucia']

const SCRIPTS = {
  intro: CHAPTER4_INTRO,
  after1: CHAPTER4_AFTER_ROUND1,
  round2Report: CHAPTER4_ROUND2_REPORT,
  protest: CHAPTER4_PROTEST,
  westReport: CHAPTER4_WEST_REPORT,
  tearRequest: CHAPTER4_TEAR_REQUEST,
  tearReport: CHAPTER4_AFTER_TEAR,
  afterBattle: CHAPTER4_AFTER_BATTLE,
  leafletIntro: CHAPTER4_LEAFLET_INTRO,
  leafletHidden: CHAPTER4_LEAFLET_HIDDEN,
  leafletReported: CHAPTER4_LEAFLET_REPORTED,
}

interface Chapter4SceneProps {
  onComplete: () => void
  onExitToTitle: () => void
  onOpenSettings: () => void
  canSkip?: boolean
}

export function Chapter4Scene({
  onComplete,
  onExitToTitle,
  onOpenSettings,
  canSkip = false,
}: Chapter4SceneProps) {
  const { save, setProgress } = useGameSave()
  const initialStage = useMemo<Stage>(() => {
    switch (save.progress?.checkpoint) {
      case 'chapter4_round1':
        return 'round1'
      case 'chapter4_after1':
        return 'after1'
      case 'chapter4_recon':
        return 'round2Recon'
      case 'chapter4_report':
        return 'round2Report'
      case 'chapter4_choice':
        return 'round2Choice'
      case 'chapter4_west':
        return 'west'
      case 'chapter4_west_d4':
        return 'westD4'
      case 'chapter4_west_report':
        return 'westReport'
      case 'chapter4_west2':
        return 'west2'
      case 'chapter4_east':
        return 'east'
      case 'chapter4_confirmed':
        return save.progress?.reconDraft ? 'confirmed' : 'round2Report'
      case 'chapter4_tear_request':
        return 'tearRequest'
      case 'chapter4_tear':
        return 'east'
      case 'chapter4_tear_report':
        return 'tearReport'
      case 'chapter4_after':
        return 'afterBattle'
      case 'chapter4_free':
        return 'freeRoam'
      case 'chapter4_leaflet':
        return 'leafletIntro'
      case 'chapter4_done':
        return 'done'
      default:
        return 'title'
    }
  }, [])
  const [stage, setStage] = useState<Stage>(initialStage)
  const [chat, setChat] = useState<ChatId | null>(null)
  const [talkedTo, setTalkedTo] = useState<Set<SpeakerId>>(() => new Set())
  const [currentSpeaker, setCurrentSpeaker] = useState<SpeakerId | null>(null)
  const [paperOpen, setPaperOpen] = useState(false)
  const [fileRackOpen, setFileRackOpen] = useState(false)
  const initialReconDraft = save.progress?.reconDraft ?? null
  const [reconPlots, setReconPlots] = useState<PlotMap | null>(
    () => initialReconDraft?.plots ?? null,
  )
  const [reconPoints, setReconPoints] = useState<Point[] | null>(
    () => initialReconDraft?.points ?? null,
  )
  const flags = save.progress?.flags ?? DEFAULT_FLAGS
  const script = SCRIPTS[stage as keyof typeof SCRIPTS]
  const paper = flags.chapter4FiredBoth ? CHAPTER4_BOTH_PAPER : CHAPTER4_CAREFUL_PAPER
  const paperItem = flags.chapter4FiredBoth
    ? CHAPTER4_BOTH_PAPER_ITEM
    : CHAPTER4_CAREFUL_PAPER_ITEM

  useEffect(() => {
    audio.stopAmbience('hum')
    const battle =
      stage === 'round1' ||
      stage === 'west' ||
      stage === 'westReport' ||
      stage === 'west2' ||
      stage === 'east' ||
      stage === 'confirmed'
    audio.playBgm(battle ? 'battle' : 'depot', { level: battle ? 0.42 : 0.44 })
  }, [stage])

  const saveChapter = useCallback(
    async (
      checkpoint: Checkpoint,
      nextFlags: StoryFlags = flags,
      reconDraft: ReconDraft | null = null,
    ) => {
      await setProgress({
        checkpoint,
        flags: { ...nextFlags },
        completed: false,
        reconDraft,
      })
    },
    [flags, setProgress],
  )

  const handleDialogueComplete = () => {
    switch (stage) {
      case 'intro':
        void saveChapter('chapter4_round1')
        setStage('round1')
        break
      case 'after1':
        void saveChapter('chapter4_recon')
        setStage('round2Recon')
        break
      case 'round2Report':
        void saveChapter('chapter4_choice')
        setStage('round2Choice')
        break
      case 'protest': {
        const plots = reconPlots ?? missionPlots(MISSIONS.chapter4West)
        const points = reconPoints ?? computePlotIntersections(plots)
        void saveChapter('chapter4_confirmed', flags, { plots, points })
        setStage('confirmed')
        break
      }
      case 'westReport':
        if (flags.chapter4H2First) {
          void saveChapter('chapter4_tear_request')
          setStage('tearRequest')
        } else {
          void saveChapter('chapter4_west2')
          setStage('west2')
        }
        break
      case 'tearRequest':
        void saveChapter('chapter4_tear')
        setStage('east')
        break
      case 'tearReport':
        void saveChapter('chapter4_after')
        setStage('afterBattle')
        break
      case 'afterBattle':
        void saveChapter('chapter4_free')
        setStage('freeRoam')
        break
      case 'leafletIntro':
        setStage('leafletDoc')
        break
      case 'leafletHidden':
      case 'leafletReported':
        setStage('done')
        break
      default:
        break
    }
  }

  const handleReconReport = async (plots: PlotMap) => {
    const points = computePlotIntersections(plots)
    setReconPlots(plots)
    setReconPoints(points)
    await saveChapter('chapter4_report', flags, { plots, points })
    setStage('round2Report')
  }

  const handlePlotsChange = useCallback(
    (plots: PlotMap, _points: Point[]) => {
      const basePlots = Object.fromEntries(
        Object.entries(plots).filter(([, plot]) => plot.post !== 'C'),
      ) as PlotMap
      const basePoints = computePlotIntersections(basePlots)
      setReconPlots(plots)
      setReconPoints(basePoints)
      void saveChapter('chapter4_confirmed', flags, { plots, points: basePoints })
    },
    [flags, saveChapter],
  )

  const handleRound2Choice = async (fireBoth: boolean) => {
    const nextFlags: StoryFlags = { ...flags, chapter4FiredBoth: fireBoth }
    if (fireBoth) {
      await saveChapter('chapter4_west', nextFlags)
      setStage('west')
      return
    }
    await saveChapter('chapter4_choice', nextFlags)
    setStage('protest')
  }

  const handleFirstStrike = async (cell?: string) => {
    const h2First = cell === 'H2'
    const nextFlags: StoryFlags = { ...flags, chapter4H2First: h2First }
    if (h2First) {
      await saveChapter('chapter4_west_d4', nextFlags)
      setStage('westD4')
      return
    }
    await saveChapter('chapter4_west_report', nextFlags)
    setStage('westReport')
  }

  const handleLeafletChoice = async (hide: boolean) => {
    const nextFlags: StoryFlags = {
      ...flags,
      goodwill:
        (flags.mariaSaved ? 1 : 0) +
        (flags.chapter2ToldTruth ? 1 : 0) +
        (flags.chapter3ToldTruth ? 1 : 0) +
        (hide ? 1 : 0),
      chapter4LeafletHidden: hide,
      luciaReported: hide ? flags.luciaReported : true,
    }
    await saveChapter('chapter4_done', nextFlags)
    setStage(hide ? 'leafletHidden' : 'leafletReported')
  }

  const openChat = (id: SpeakerId) => {
    if (stage !== 'freeRoam' || !(id in CHAPTER4_CHAT_SCRIPTS)) return
    setCurrentSpeaker(null)
    setChat(id as ChatId)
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

  const handleDocSelect = (doc: PaperDoc) => {
    setFileRackOpen(false)
    if (doc.newspaperId === 'chapter4Both' || doc.newspaperId === 'chapter4Careful') {
      setPaperOpen(true)
    }
  }

  const handleSkip = () => {
    if (stage === 'intro') {
      void saveChapter('chapter4_round1')
      setStage('round1')
      return
    }
    if (stage === 'after1') {
      void saveChapter('chapter4_recon')
      setStage('round2Recon')
      return
    }
    if (stage === 'round2Report') {
      void saveChapter('chapter4_choice')
      setStage('round2Choice')
      return
    }
    if (stage === 'protest') {
      void saveChapter('chapter4_confirmed')
      setStage('confirmed')
      return
    }
    if (stage === 'westReport') {
      if (flags.chapter4H2First) {
        void saveChapter('chapter4_tear_request')
        setStage('tearRequest')
      } else {
        void saveChapter('chapter4_west2')
        setStage('west2')
      }
      return
    }
    if (stage === 'tearRequest') {
      void saveChapter('chapter4_tear')
      setStage('east')
      return
    }
    if (stage === 'tearReport') {
      void saveChapter('chapter4_after')
      setStage('afterBattle')
      return
    }
    if (stage === 'afterBattle') {
      void saveChapter('chapter4_free')
      setStage('freeRoam')
      return
    }
    if (stage === 'leafletIntro') {
      setStage('leafletChoice')
      return
    }
    if (stage === 'leafletHidden' || stage === 'leafletReported') {
      setStage('done')
    }
  }

  if (stage === 'title') {
    return (
      <section className="ending-card scene-root chapter4-card">
        <div className="ending-kicker">CHAPTER 04 / ARMORED COUNTERATTACK</div>
        <div className="ending-title">第4章 · 装甲反冲击</div>
        <div className="ending-rule" />
        <div className="ending-sub">王历四十七年 · 九月二十八日</div>
        <div className="ending-sub">圣安东 · 铁巢炮组</div>
        <button type="button" className="btn btn-primary" onClick={() => setStage('intro')}>
          开始
        </button>
      </section>
    )
  }

  if (stage === 'done') {
    return (
      <section className="ending-card scene-root chapter4-card">
        <div className="ending-kicker">CHAPTER 04 / ARMORED COUNTERATTACK</div>
        <div className="ending-title">第4章 · 装甲反冲击</div>
        <div className="ending-rule" />
        <div className="ending-sub">完</div>
        <button type="button" className="btn btn-primary" onClick={onComplete}>
          进入第5章
        </button>
      </section>
    )
  }

  if (stage === 'round1') {
    return (
      <FireControl
        key={MISSIONS.chapter4Round1.id}
        mission={MISSIONS.chapter4Round1}
        mapData={ST_ANTON_MAP}
        allowMiss
        coachName="新装填手"
        onExitToTitle={onExitToTitle}
        onFire={async () => {
          await saveChapter('chapter4_after1')
          setStage('after1')
        }}
      />
    )
  }

  if (stage === 'round2Recon') {
    return (
      <FireControl
        key={MISSIONS.chapter4Recon.id}
        mission={MISSIONS.chapter4Recon}
        mapData={ST_ANTON_MAP}
        reconMode
        onReport={handleReconReport}
        onExitToTitle={onExitToTitle}
      />
    )
  }

  if (stage === 'west') {
    return (
      <FireControl
        key={MISSIONS.chapter4West.id}
        mission={MISSIONS.chapter4West}
        mapData={ST_ANTON_MAP}
        allowMiss
        initialPlots={reconPlots ?? undefined}
        reusePlots
        onExitToTitle={onExitToTitle}
        onFire={handleFirstStrike}
      />
    )
  }

  if (stage === 'westD4') {
    return (
      <FireControl
        key={MISSIONS.chapter4WestD4.id}
        mission={MISSIONS.chapter4WestD4}
        mapData={ST_ANTON_MAP}
        allowMiss
        initialPlots={reconPlots ?? undefined}
        reusePlots
        onExitToTitle={onExitToTitle}
        onFire={async () => {
          await saveChapter('chapter4_west_report', { ...flags, chapter4H2First: true })
          setStage('westReport')
        }}
      />
    )
  }

  if (stage === 'west2') {
    return (
      <FireControl
        key={MISSIONS.chapter4West2.id}
        mission={MISSIONS.chapter4West2}
        mapData={ST_ANTON_MAP}
        allowMiss
        initialPlots={reconPlots ?? undefined}
        reusePlots
        onExitToTitle={onExitToTitle}
        onFire={async () => {
          await saveChapter('chapter4_tear_request')
          setStage('tearRequest')
        }}
      />
    )
  }

  if (stage === 'east') {
    return (
      <FireControl
        key={MISSIONS.chapter4East.id}
        mission={MISSIONS.chapter4East}
        mapData={ST_ANTON_MAP}
        allowMiss
        initialPlots={reconPlots ?? undefined}
        reusePlots
        onExitToTitle={onExitToTitle}
        onFire={async () => {
          await saveChapter('chapter4_tear_report')
          setStage('tearReport')
        }}
      />
    )
  }

  if (stage === 'confirmed') {
    return (
      <FireControl
        key={MISSIONS.chapter4Confirmed.id}
        mission={MISSIONS.chapter4Confirmed}
        mapData={ST_ANTON_MAP}
        allowMiss
        candidatePoints={
          reconPoints ??
          computePlotIntersections(missionPlots(MISSIONS.chapter4West))
        }
        initialPlots={reconPlots ?? missionPlots(MISSIONS.chapter4West)}
        onPlotsChange={handlePlotsChange}
        onExitToTitle={onExitToTitle}
        onFire={async () => {
          await saveChapter('chapter4_tear_request')
          setStage('tearRequest')
        }}
      />
    )
  }

  if (stage === 'round2Choice') {
    return (
      <section className="chapter4-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="chapter4-choice">
          <div className="chapter4-choice-card">
            <div className="chapter4-choice-kicker">DECISION / 上尉的命令</div>
            <h2>上尉命令对两个目标点都开火。</h2>
            <button type="button" className="btn btn-primary" onClick={() => handleRound2Choice(true)}>
              服从，开火。
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => handleRound2Choice(false)}>
              抗议，要求观察哨核实。
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'leafletChoice') {
    return (
      <section className="chapter4-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="chapter4-choice">
          <div className="chapter4-choice-card">
            <div className="chapter4-choice-kicker">DECISION / 传单</div>
            <h2>露西亚塞给你的传单，怎么处理？</h2>
            <button type="button" className="btn btn-primary" onClick={() => handleLeafletChoice(true)}>
              把传单收起来。
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => handleLeafletChoice(false)}>
              交给阿尔瓦罗。
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'leafletDoc') {
    return (
      <PaperReadOverlay
        doc={LEAFLET_DOC}
        onClose={() => setStage('leafletChoice')}
        closeLabel="折起传单"
        hint="利伯塔人民抵抗组织的传单"
      />
    )
  }

  if (stage === 'freeRoam') {
    return (
      <section className="chapter4-scene scene-root">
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
            <strong>第4章</strong>
            <span>装甲反冲击</span>
            <span className="prologue-location">王历四十七年 · 九月二十八日</span>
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
              subtitle="第4章 · 装甲反冲击"
            />
          </div>
        </header>

        <aside className="objective-card">
          <div className="objective-kicker">FREE TIME / 当天夜里</div>
          <div className="objective-title">装甲反冲击之后</div>
          <ul className="objective-list">
            <li>读一读今天的报纸</li>
            <li>和炮组聊聊</li>
          </ul>
        </aside>

        {!chat ? (
          <CharacterStrip
            layout="vertical"
            ids={CHAPTER4_CHAT_IDS}
            activeSpeaker={currentSpeaker}
            talkedTo={talkedTo}
            onSelect={openChat}
            nameOverrides={{ alvaro: { shortName: '上尉', role: '炮长' } }}
          />
        ) : null}

        <div className="free-roam-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={async () => {
              await saveChapter('chapter4_leaflet')
              setStage('leafletIntro')
            }}
          >
            结束自由活动
          </button>
          <span className="free-roam-note">露西亚还在炮塔门口</span>
        </div>

        <FileRack
          docs={[paperItem]}
          open={fileRackOpen}
          onClose={() => setFileRackOpen(false)}
          onSelect={handleDocSelect}
        />

        {paperOpen ? (
          <NewspaperView paper={paper} onClose={() => setPaperOpen(false)} closeLabel="放下报纸" />
        ) : null}

        {chat ? (
          <DialogueBox
            key={`ch4-chat-${chat}`}
            script={CHAPTER4_CHAT_SCRIPTS[chat]}
            variant="chat"
            active
            onLine={(line) => setCurrentSpeaker(line.speaker)}
            onComplete={handleChatComplete}
            nameOverrides={{ alvaro: { shortName: '上尉', role: '上尉 / 炮长' } }}
          />
        ) : null}

      </section>
    )
  }

  return (
    <section className="prologue-scene scene-root chapter4-scene">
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
          <strong>第4章</strong>
          <span>装甲反冲击</span>
          <span className="prologue-location">王历四十七年 · 九月二十八日</span>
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
            subtitle="第4章 · 装甲反冲击"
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
