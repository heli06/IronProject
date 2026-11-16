import { useCallback, useEffect, useMemo, useState } from 'react'
import { audio } from '../game/audio'
import { DialogueHistoryButton } from '../game/DialogueHistory'
import { useGameSave } from '../game/SaveContext'
import { isIqiyiEnvironment } from '../game/iqiyi'
import { DEFAULT_FLAGS } from '../game/save'
import { useRewardedAd } from '../game/useRewardedAd'
import type { AlvaroFate, Checkpoint, EndingId, StoryFlags } from '../game/types'
import {
  CHAPTER6_ALVARO_BOUND,
  CHAPTER6_ALVARO_KILLED,
  CHAPTER6_ALVARO_WITNESS,
  CHAPTER6_COMMAND,
  CHAPTER6_CONFLICT,
  CHAPTER6_NO_LUCIA_COMMAND,
  CHAPTER6_NO_PISTOL,
  CHAPTER6_ROYAL_AFTERMATH,
  CHAPTER6_SOLO_CONTACT,
  CHAPTER6_SOLO_CONTACT_NO_LUCIA,
  CHAPTER6_SOLO_ORDER,
  CHAPTER6_SOLO_REFUSAL,
  CHAPTER6_SOLO_PISTOL,
  CHAPTER6_UPRISING,
  CHAPTER6_UPRISING_DEFENSE,
  chapter6LuciaNight,
  chapter6UprisingAftermath,
} from '../content/chapter6'
import { MISSIONS } from '../content/missions'
import { ALTAMIRA_MAP } from '../content/map'
import { DialogueBox } from '../components/DialogueBox'
import { FireControl } from '../components/FireControl'
import { SceneSubtitleTransition } from '../components/SceneSubtitleTransition'
import { PauseMenuButton, SoundToggleButton } from '../components/TopBarControls'
import { EndingScene } from './EndingScene'
import bgTurret from '../../assets/images/bg-turret.webp'

type Stage =
  | 'title'
  | 'luciaNight'
  | 'commandTransition'
  | 'command'
  | 'doorChoice'
  | 'uprising'
  | 'judgment'
  | 'alvaroResult'
  | 'defense'
  | 'lastStand'
  | 'soloOrder'
  | 'soloDecision'
  | 'soloRefusal'
  | 'soloPistol'
  | 'soloPistolChoice'
  | 'noPistol'
  | 'soloContact'
  | 'conflict'
  | 'conflictChoice'
  | 'generalBarrage'
  | 'royalStrike'
  | 'royalAftermath'
  | 'uprisingAftermath'
  | 'endingTransition'
  | 'bad'
  | 'ending'

interface Chapter6SceneProps {
  onComplete: () => void
  onExitToTitle: () => void
  onOpenSettings: () => void
  canSkip?: boolean
}

const ALVARO_RESULT_SCRIPTS = {
  bound: CHAPTER6_ALVARO_BOUND,
  killed: CHAPTER6_ALVARO_KILLED,
  witness: CHAPTER6_ALVARO_WITNESS,
} as const

export function Chapter6Scene({
  onComplete,
  onExitToTitle,
  onOpenSettings,
  canSkip = false,
}: Chapter6SceneProps) {
  const { save, setProgress, recordEnding } = useGameSave()
  const flags = save.progress?.flags ?? DEFAULT_FLAGS
  const canFullUprising = flags.goodwill >= 3 && !flags.luciaReported
  const mariaAlive = flags.mariaSaved || flags.mariaFate === 'injured'
  const luciaNight = useMemo(() => chapter6LuciaNight(mariaAlive), [mariaAlive])

  const initialStage = (() => {
    switch (save.progress?.checkpoint) {
      case 'chapter6_night':
        return canFullUprising ? 'luciaNight' : 'command'
      case 'chapter6_command':
        return 'commandTransition'
      case 'chapter6_door':
        return canFullUprising ? 'doorChoice' : 'soloOrder'
      case 'chapter6_uprising':
        return 'uprising'
      case 'chapter6_judgment':
        return 'judgment'
      case 'chapter6_alvaro_result':
        return 'alvaroResult'
      case 'chapter6_defense':
        return 'defense'
      case 'chapter6_solo_contact':
        return 'soloContact'
      case 'chapter6_last_stand':
        return 'lastStand'
      case 'chapter6_solo':
        return 'soloOrder'
      case 'chapter6_solo_refusal':
        return 'soloRefusal'
      case 'chapter6_conflict':
        return 'conflict'
      case 'chapter6_general':
        return 'generalBarrage'
      case 'chapter6_royal':
        return 'royalStrike'
      case 'chapter6_royal_aftermath':
        return 'royalAftermath'
      case 'chapter6_uprising_aftermath':
        return 'uprisingAftermath'
      case 'chapter6_done':
        return 'ending'
      default:
        return 'title'
    }
  })()

  const [stage, setStage] = useState<Stage>(initialStage)
  const [alvaroResult, setAlvaroResult] = useState<keyof typeof ALVARO_RESULT_SCRIPTS>(() =>
    flags.alvaroFate === 'dead'
      ? 'killed'
      : flags.alvaroFate === 'witness'
        ? 'witness'
        : 'bound',
  )
  const [selectedAlvaroFate, setSelectedAlvaroFate] = useState<AlvaroFate>('none')
  const [endingId, setEndingId] = useState<EndingId>(flags.chapter6Ending ?? 'uprising')
  const [badReturnStage, setBadReturnStage] = useState<Stage>('lastStand')
  const [pistolTime, setPistolTime] = useState(3)
  const [underAttack, setUnderAttack] = useState(false)
  const [endingTransitionText, setEndingTransitionText] = useState('十月七日 · 清晨')
  const adEnabled = isIqiyiEnvironment()
  const ad = useRewardedAd()

  const handleBadReturn = () => {
    if (ad.pending) return
    if (!adEnabled) {
      setStage(badReturnStage)
      return
    }
    void ad.request(() => setStage(badReturnStage))
  }

  const saveChapter = useCallback(
    async (checkpoint: Checkpoint, nextFlags: StoryFlags = flags) => {
      await setProgress({ checkpoint, flags: { ...nextFlags }, completed: false })
    },
    [flags, setProgress],
  )

  useEffect(() => {
    audio.stopAmbience('hum')
    const sadStages: Stage[] = ['royalAftermath', 'uprisingAftermath', 'endingTransition', 'bad', 'ending']
    const nightStages: Stage[] = ['luciaNight', 'commandTransition', 'command', 'doorChoice', 'noPistol']
    const battleStages: Stage[] = [
      'uprising',
      'judgment',
      'alvaroResult',
      'defense',
      'lastStand',
      'soloOrder',
      'soloDecision',
      'soloRefusal',
      'soloPistol',
      'soloPistolChoice',
      'soloContact',
      'conflict',
      'conflictChoice',
      'generalBarrage',
      'royalStrike',
    ]
    if (sadStages.includes(stage)) {
      audio.playBgm('sad', { level: 0.5 })
      return
    }
    if (nightStages.includes(stage)) {
      audio.playBgm('night', { level: 0.32 })
      return
    }
    if (battleStages.includes(stage)) {
      audio.playBgm('battle', { level: 0.4 })
      return
    }
    audio.playBgm('depot', { level: 0.36 })
  }, [stage])

  useEffect(() => {
    if (stage !== 'soloPistolChoice') return
    setPistolTime(3)
    const timer = window.setInterval(() => {
      setPistolTime((value) => Math.max(0, value - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [stage])

  useEffect(() => {
    if (stage === 'soloPistolChoice' && pistolTime <= 0) {
      setBadReturnStage('soloPistolChoice')
      setStage('bad')
    }
  }, [pistolTime, stage])

  const script =
    stage === 'luciaNight'
      ? luciaNight
      : stage === 'command'
        ? canFullUprising
          ? CHAPTER6_COMMAND
          : CHAPTER6_NO_LUCIA_COMMAND
        : stage === 'uprising'
          ? CHAPTER6_UPRISING
          : stage === 'alvaroResult'
            ? ALVARO_RESULT_SCRIPTS[alvaroResult]
            : stage === 'defense'
              ? CHAPTER6_UPRISING_DEFENSE
              : stage === 'soloOrder'
                ? CHAPTER6_SOLO_ORDER
                : stage === 'soloRefusal'
                  ? CHAPTER6_SOLO_REFUSAL
                  : stage === 'soloPistol'
                  ? CHAPTER6_SOLO_PISTOL
                  : stage === 'soloContact'
                    ? flags.luciaReported
                      ? CHAPTER6_SOLO_CONTACT_NO_LUCIA
                      : CHAPTER6_SOLO_CONTACT
                    : stage === 'conflict'
                      ? CHAPTER6_CONFLICT
                      : stage === 'royalAftermath'
                        ? CHAPTER6_ROYAL_AFTERMATH
                        : stage === 'uprisingAftermath'
                          ? chapter6UprisingAftermath(
                              flags.chapter6DoorOpened ?? canFullUprising,
                            )
                          : stage === 'noPistol'
                          ? CHAPTER6_NO_PISTOL
                          : null

  const handleDialogueComplete = () => {
    switch (stage) {
      case 'luciaNight':
        void saveChapter('chapter6_command')
        setStage('commandTransition')
        break
      case 'command':
        if (canFullUprising) {
          void saveChapter('chapter6_door')
          setStage('doorChoice')
        } else {
          void saveChapter('chapter6_solo')
          setStage('soloOrder')
        }
        break
      case 'uprising':
        void saveChapter('chapter6_judgment')
        setStage('judgment')
        break
      case 'alvaroResult':
        void saveChapter('chapter6_defense')
        setStage('defense')
        break
      case 'defense':
        void saveChapter('chapter6_last_stand')
        setStage('lastStand')
        break
      case 'soloOrder':
        void saveChapter('chapter6_solo')
        setStage('soloDecision')
        break
      case 'soloRefusal':
        if (flags.hasPistol) {
          setStage('soloPistol')
        } else {
          setStage('noPistol')
        }
        break
      case 'soloPistol':
        setStage('soloPistolChoice')
        break
      case 'soloContact':
        void saveChapter('chapter6_last_stand')
        setStage('lastStand')
        break
      case 'conflict':
        void saveChapter('chapter6_conflict')
        setStage('conflictChoice')
        break
      case 'royalAftermath':
        void finishEnding('celebrated', 'retired')
        break
      case 'uprisingAftermath':
        void finishEnding('uprising')
        break
      case 'noPistol':
        setBadReturnStage('soloDecision')
        setStage('bad')
        break
      default:
        break
    }
  }

  const handleSkip = () => {
    if (stage === 'luciaNight' || stage === 'command') {
      if (canFullUprising) {
        void saveChapter('chapter6_door')
        setStage('doorChoice')
      } else {
        void saveChapter('chapter6_solo')
        setStage('soloDecision')
      }
      return
    }
    if (stage === 'uprising') {
      void saveChapter('chapter6_judgment')
      setStage('judgment')
      return
    }
    if (stage === 'alvaroResult' || stage === 'defense') {
      void saveChapter('chapter6_last_stand')
      setStage('lastStand')
      return
    }
    if (stage === 'soloOrder') {
      void saveChapter('chapter6_solo')
      setStage('soloDecision')
      return
    }
    if (stage === 'soloRefusal') {
      if (flags.hasPistol) {
        setStage('soloPistol')
      } else {
        setStage('noPistol')
      }
      return
    }
    if (stage === 'soloPistol') {
      setStage('soloPistolChoice')
      return
    }
    if (stage === 'soloContact') {
      void saveChapter('chapter6_last_stand')
      setStage('lastStand')
      return
    }
    if (stage === 'conflict') {
      void saveChapter('chapter6_conflict')
      setStage('conflictChoice')
      return
    }
    if (stage === 'royalAftermath') {
      void finishEnding('celebrated', 'retired')
      return
    }
    if (stage === 'uprisingAftermath') {
      void finishEnding('uprising')
      return
    }
    if (stage === 'noPistol') {
      setStage('bad')
    }
  }

  const handleDoorChoice = async (open: boolean) => {
    const nextFlags: StoryFlags = { ...flags, chapter6DoorOpened: open }
    if (open) {
      await saveChapter('chapter6_uprising', nextFlags)
      setStage('uprising')
      return
    }
    await saveChapter('chapter6_solo', nextFlags)
    setStage('soloOrder')
  }

  const handleSoloDecision = async (obey: boolean) => {
    if (obey) {
      await saveChapter('chapter6_conflict')
      setStage('conflict')
      return
    }
    await saveChapter('chapter6_solo_refusal')
    setStage('soloRefusal')
  }

  const handleJudgment = async (fate: keyof typeof ALVARO_RESULT_SCRIPTS) => {
    setAlvaroResult(fate)
    setSelectedAlvaroFate(fate === 'killed' ? 'dead' : fate)
    const nextFlags: StoryFlags = {
      ...flags,
      alvaroFate: fate === 'killed' ? 'dead' : fate,
    }
    await saveChapter('chapter6_alvaro_result', nextFlags)
    setStage('alvaroResult')
  }

  const handleSoloShoot = async () => {
    audio.playSfx('gunshot', { volume: 1 })
    setSelectedAlvaroFate('dead')
    const nextFlags: StoryFlags = { ...flags, alvaroFate: 'dead' }
    await saveChapter('chapter6_solo_contact', nextFlags)
    setStage('soloContact')
  }

  const handleSoloNoShoot = () => {
    setBadReturnStage('soloPistolChoice')
    setStage('noPistol')
  }

  const finishEnding = async (id: EndingId, fate?: AlvaroFate) => {
    const finalFate = fate ?? (selectedAlvaroFate !== 'none' ? selectedAlvaroFate : flags.alvaroFate)
    const nextFlags: StoryFlags = {
      ...flags,
      chapter6Ending: id,
      ...(finalFate ? { alvaroFate: finalFate } : {}),
    }
    const endings = Array.from(new Set([...(save.progress?.endings ?? []), id]))
    await recordEnding(id)
    await setProgress({
      checkpoint: 'chapter6_done',
      flags: nextFlags,
      completed: true,
      endings,
    })
    setEndingId(id)
    setEndingTransitionText(id === 'celebrated' ? '数周后' : '十月七日 · 清晨')
    setStage('endingTransition')
  }

  const handleConflictChoice = async (side: 'general' | 'royal') => {
    if (side === 'general') {
      await saveChapter('chapter6_general')
      setStage('generalBarrage')
    } else {
      await saveChapter('chapter6_royal')
      setStage('royalStrike')
    }
  }

  const handleBad = (returnStage: Stage) => {
    setBadReturnStage(returnStage)
    setStage('bad')
  }

  if (stage === 'title') {
    return (
      <section className="ending-card scene-root chapter6-card">
        <div className="ending-kicker">CHAPTER 06 / THE LAST NIGHT</div>
        <div className="ending-title">第6章 · 最后一夜</div>
        <div className="ending-rule" />
        <div className="ending-sub">王历四十七年 · 十月五日深夜—十月七日</div>
        <div className="ending-sub">阿尔塔米拉 · 铁巢炮组</div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={async () => {
            if (canFullUprising) {
              await saveChapter('chapter6_night')
              setStage('luciaNight')
            } else {
              await saveChapter('chapter6_command')
              setStage('command')
            }
          }}
        >
          开始
        </button>
      </section>
    )
  }

  if (stage === 'doorChoice') {
    return (
      <section className="chapter6-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="scene-shade soft" />
        <div className="lamp-glow" />
        <div className="vignette" />
        <div className="chapter6-choice">
          <div className="chapter6-choice-card">
            <div className="chapter6-choice-kicker">20:00 / 侧门</div>
            <h2>今晚八点。侧门。</h2>
            <p>露西亚和利伯塔渗透小队在等你。</p>
            <button type="button" className="btn btn-primary" onClick={() => void handleDoorChoice(true)}>
              去打开侧门
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => void handleDoorChoice(false)}>
              不去
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'judgment') {
    return (
      <section className="chapter6-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="scene-shade soft" />
        <div className="lamp-glow" />
        <div className="vignette" />
        <div className="chapter6-choice">
          <div className="chapter6-choice-card">
            <div className="chapter6-choice-kicker">DECISION / 阿尔瓦罗</div>
            <h2>由你来审判上尉。</h2>
            <button type="button" className="btn btn-primary" onClick={() => void handleJudgment('bound')}>
              绑起来。别伤他。
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => void handleJudgment('killed')}>
              他不该活着。送他上路。
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => void handleJudgment('witness')}>
              我再劝劝他。
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'soloDecision') {
    return (
      <section className="chapter6-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="scene-shade soft" />
        <div className="lamp-glow" />
        <div className="vignette" />
        <div className="chapter6-choice">
          <div className="chapter6-choice-card">
            <div className="chapter6-choice-kicker">11:55 / 最后命令</div>
            <h2>阿尔瓦罗在等你回答。</h2>
            <button type="button" className="btn btn-primary" onClick={() => void handleSoloDecision(true)}>
              服从命令
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => void handleSoloDecision(false)}>
              拒绝命令
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'soloPistolChoice') {
    return (
      <section className="chapter6-scene scene-root chapter6-pistol-scene">
        <div className="chapter6-pistol-card">
          <div className="chapter6-choice-kicker">3 SECONDS</div>
          <h2>{pistolTime} 秒</h2>
          <p>要么你死，要么我死。</p>
          <div className="chapter6-pistol-actions">
            <button type="button" className="btn btn-primary" onClick={() => void handleSoloShoot()}>
              开枪
            </button>
            <button type="button" className="btn btn-ghost" onClick={handleSoloNoShoot}>
              不开枪
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'conflictChoice') {
    return (
      <section className="chapter6-scene scene-root">
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="scene-shade soft" />
        <div className="lamp-glow" />
        <div className="vignette" />
        <div className="chapter6-choice">
          <div className="chapter6-choice-card">
            <div className="chapter6-choice-kicker">DECISION / 两封命令</div>
            <h2>一封让打，一封让停。</h2>
            <button type="button" className="btn btn-primary" onClick={() => void handleConflictChoice('general')}>
              执行将军的命令
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => void handleConflictChoice('royal')}>
              执行王室军事监察处的命令
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (stage === 'lastStand') {
    return (
      <FireControl
        mission={MISSIONS.chapter6Uprising}
        mapData={ALTAMIRA_MAP}
        allowMiss={false}
        underAttack
        onExitToTitle={onExitToTitle}
        onTimeout={() => handleBad('lastStand')}
        onFire={() => {
          void (async () => {
            await saveChapter('chapter6_uprising_aftermath')
            setStage('uprisingAftermath')
          })()
        }}
      />
    )
  }

  if (stage === 'generalBarrage') {
    return (
      <FireControl
        mission={MISSIONS.chapter6FinalBarrage}
        mapData={ALTAMIRA_MAP}
        allowMiss={false}
        onExitToTitle={onExitToTitle}
        onFire={() => void finishEnding('conquered', 'promoted')}
      />
    )
  }

  if (stage === 'royalStrike') {
    return (
      <FireControl
        mission={MISSIONS.chapter6Royal}
        mapData={ALTAMIRA_MAP}
        allowMiss={false}
        onExitToTitle={onExitToTitle}
        onFire={() => {
          void (async () => {
            await saveChapter('chapter6_royal_aftermath')
            setStage('royalAftermath')
          })()
        }}
      />
    )
  }

  if (stage === 'bad') {
    return (
      <section className="ending-card scene-root ending-card-bad">
        <div className="ending-kicker">BAD ENDING / BENEATH THE TURRET</div>
        <div className="ending-title">你辜负了阿尔登</div>
        <div className="ending-rule" />
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleBadReturn}
          disabled={ad.pending}
        >
          {ad.pending && adEnabled ? '广告播放中……' : '回到选择前'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onExitToTitle}>
          返回标题
        </button>
        {adEnabled && ad.message ? <p className="fire-bad-ending-detail">{ad.message}</p> : null}
      </section>
    )
  }

  if (stage === 'endingTransition') {
    return <SceneSubtitleTransition text={endingTransitionText} onDone={() => setStage('ending')} />
  }

  if (stage === 'ending') {
    return <EndingScene endingId={endingId} onReturn={onComplete} />
  }

  if (stage === 'commandTransition') {
    return <SceneSubtitleTransition text="第二天" onDone={() => setStage('command')} />
  }

  if (stage === 'command' && canFullUprising && !script) {
    return <SceneSubtitleTransition text="当晚八点" onDone={() => setStage('doorChoice')} />
  }

  if (script) {
    return (
      <section
        className={`chapter6-scene scene-root ${
          (stage === 'defense' || stage === 'soloContact') && underAttack
            ? 'is-under-attack'
            : ''
        }`}
      >
        <div className="prologue-backdrop with-art" aria-hidden="true">
          <div className="prologue-bg-art">
            <img className="is-art-active" src={bgTurret} alt="" draggable={false} />
          </div>
        </div>
        <div className="scene-shade soft" />
        <div className="lamp-glow" />
        <div className="vignette" />
        {(stage === 'defense' || stage === 'soloContact') && underAttack ? (
          <div className="chapter6-attack-overlay" aria-hidden="true" />
        ) : null}
        <header className="top-bar prologue-top">
          <div className="chapter-label">
            <strong>第6章</strong>
            <span>最后一夜</span>
            <span className="prologue-location">
              王历四十七年 ·{' '}
              {stage === 'uprisingAftermath' || stage === 'royalAftermath' ? '十月七日' : '十月六日'}
            </span>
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
              subtitle="第6章 · 最后一夜"
            />
            </div>
        </header>
        <DialogueBox
          key={stage}
          script={script}
          onComplete={handleDialogueComplete}
          onLine={(line) => {
            if (line.text.includes('向铁巢开火')) setUnderAttack(true)
          }}
          nameOverrides={{ alvaro: { shortName: '上尉', role: '炮长' } }}
        />
      </section>
    )
  }

  return null
}
