import { useCallback, useEffect, useState, type MouseEvent } from 'react'
import { useGameSave } from './game/SaveContext'
import { audio } from './game/audio'
import { useDialogueHistory } from './game/DialogueHistory'
import { DEFAULT_FLAGS, flagsForChapterStart } from './game/save'
import type { EndingId, SceneId, StoryChapterId } from './game/types'
import { BootScreen } from './components/BootScreen'
import { DebugPanel } from './components/DebugPanel'
import { TitleScene } from './scenes/TitleScene'
import { LetterScene } from './scenes/LetterScene'
import { CinematicScene } from './scenes/CinematicScene'
import { PrologueScene } from './scenes/PrologueScene'
import { Chapter1Scene } from './scenes/Chapter1Scene'
import { Chapter2Scene } from './scenes/Chapter2Scene'
import { Chapter3Scene } from './scenes/Chapter3Scene'
import { Chapter4Scene } from './scenes/Chapter4Scene'
import { Chapter5Scene } from './scenes/Chapter5Scene'
import { Chapter6Scene } from './scenes/Chapter6Scene'
import { EndingScene } from './scenes/EndingScene'
import { SettingsPanel } from './components/SettingsPanel'
import { AboutPanel } from './components/AboutPanel'
import { AudioDiagnosticsPanel } from './components/AudioDiagnosticsPanel'
import { FireControl } from './components/FireControl'
import { MISSIONS } from './content/missions'

const DEBUG_ENABLED = new URLSearchParams(window.location.search).get('debug') === '1'

const CHAPTER_BY_SCENE: Partial<Record<SceneId, StoryChapterId>> = {
  prologue: 'prologue',
  chapter1: 'chapter1',
  chapter2: 'chapter2',
  chapter3: 'chapter3',
  chapter4: 'chapter4',
  chapter5: 'chapter5',
  chapter6: 'chapter6',
}

const REPLAY_KEY = 'beneath-the-turret:replay'

function rememberReplay(value: boolean) {
  try {
    if (value) sessionStorage.setItem(REPLAY_KEY, '1')
    else sessionStorage.removeItem(REPLAY_KEY)
  } catch {
    // 忽略隐私模式下不可用的存储
  }
}

function isReplayRemembered(): boolean {
  try {
    return sessionStorage.getItem(REPLAY_KEY) === '1'
  } catch {
    return false
  }
}

export function App() {
  const { status, save, startNewGame, setProgress, markChapterSeen, unlockAll } = useGameSave()
  const { clear: clearDialogueHistory } = useDialogueHistory()
  const [scene, setScene] = useState<SceneId>('title')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [audioDebugOpen, setAudioDebugOpen] = useState(false)
  const [debugFireOpen, setDebugFireOpen] = useState(false)
  const [debugPanelOpen, setDebugPanelOpen] = useState(false)
  const [debugPrologueStage, setDebugPrologueStage] = useState<'afterMission1' | null>(null)
  const [chapterReplay, setChapterReplay] = useState(false)
  const [viewEndingId, setViewEndingId] = useState<EndingId | null>(null)
  const currentChapter = CHAPTER_BY_SCENE[scene]
  const skipDialogue =
    chapterReplay ||
    save.progress?.completed === true ||
    save.meta.hasCompletedStory ||
    Boolean(currentChapter && save.meta.seenChapters[currentChapter])

  useEffect(() => {
    const unlock = () => audio.unlock()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  useEffect(() => {
    const onVisibility = () => audio.handleVisibility(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    const audioChapter =
      scene === 'letter' || scene === 'cinematic' ? 'prologue' : currentChapter ?? null
    audio.setChapter(audioChapter)

    if (scene === 'title') {
      audio.stopAmbience('hum')
      audio.stopAmbience('wind')
      audio.playBgm('city', { level: 0.74 })
    } else if (scene === 'letter') {
      audio.stopAmbience('wind')
      audio.stopAmbience('hum')
      audio.stopBgm(900)
    } else if (scene === 'cinematic') {
      audio.stopBgm(650)
      audio.startAmbience('wind')
      audio.stopAmbience('hum')
    } else if (scene === 'prologue') {
      audio.stopAmbience('wind')
      audio.stopAmbience('hum')
    }
  }, [scene, currentChapter])

  const handleStartNew = useCallback(async () => {
    setChapterReplay(false)
    rememberReplay(false)
    clearDialogueHistory()
    await startNewGame()
    setScene('letter')
  }, [clearDialogueHistory, startNewGame])

  const handleContinue = useCallback(() => {
    const checkpoint = save.progress?.checkpoint
    if (!checkpoint) {
      setScene('title')
      return
    }
    const replay = isReplayRemembered()
    if (checkpoint.startsWith('chapter6')) {
      setChapterReplay(replay)
      setScene('chapter6')
      return
    }
    if (checkpoint.startsWith('chapter5')) {
      setChapterReplay(replay)
      setScene('chapter5')
      return
    }
    if (checkpoint.startsWith('chapter4')) {
      setChapterReplay(replay)
      setScene('chapter4')
      return
    }
    if (checkpoint.startsWith('chapter3')) {
      setChapterReplay(replay)
      setScene('chapter3')
      return
    }
    if (checkpoint.startsWith('chapter2')) {
      setChapterReplay(replay)
      setScene('chapter2')
      return
    }
    if (checkpoint === 'completed' || checkpoint.startsWith('chapter1')) {
      setChapterReplay(replay)
      setScene('chapter1')
      return
    }
    if (checkpoint === 'letter') {
      setScene('letter')
      return
    }
    if (checkpoint === 'letter_done') {
      setScene('cinematic')
      return
    }
    setScene('prologue')
  }, [save.progress?.checkpoint])

  const handleLetterContinue = useCallback(async () => {
    const flags = save.progress?.flags ?? DEFAULT_FLAGS
    await setProgress({ checkpoint: 'letter_done', flags: { ...flags }, completed: false })
    setScene('cinematic')
  }, [save.progress?.flags, setProgress])

  const handleCinematicDone = useCallback(async () => {
    const flags = save.progress?.flags ?? DEFAULT_FLAGS
    await setProgress({ checkpoint: 'opening', flags: { ...flags }, completed: false })
    setScene('prologue')
  }, [save.progress?.flags, setProgress])

  const handlePrologueComplete = useCallback(() => {
    setDebugPrologueStage(null)
    setChapterReplay(false)
    rememberReplay(false)
    audio.stopBgm(1200)
    void markChapterSeen('prologue')
    setScene('chapter1')
  }, [markChapterSeen])

  const handleChapter1Complete = useCallback(async () => {
    audio.stopBgm(1200)
    setChapterReplay(false)
    rememberReplay(false)
    await markChapterSeen('chapter1')
    const flags = save.progress?.flags ?? DEFAULT_FLAGS
    await setProgress({ checkpoint: 'chapter2', flags: { ...flags }, completed: false })
    setScene('chapter2')
  }, [markChapterSeen, save.progress?.flags, setProgress])

  const handleChapter2Complete = useCallback(async () => {
    audio.stopBgm(1200)
    setChapterReplay(false)
    rememberReplay(false)
    await markChapterSeen('chapter2')
    const flags = save.progress?.flags ?? DEFAULT_FLAGS
    await setProgress({ checkpoint: 'chapter3', flags: { ...flags }, completed: false })
    setScene('chapter3')
  }, [markChapterSeen, save.progress?.flags, setProgress])

  const handleChapter3Complete = useCallback(async () => {
    audio.stopBgm(1200)
    setChapterReplay(false)
    rememberReplay(false)
    await markChapterSeen('chapter3')
    const flags = save.progress?.flags ?? DEFAULT_FLAGS
    await setProgress({ checkpoint: 'chapter4', flags: { ...flags }, completed: false })
    setScene('chapter4')
  }, [markChapterSeen, save.progress?.flags, setProgress])

  const handleChapter4Complete = useCallback(async () => {
    audio.stopBgm(1200)
    setChapterReplay(false)
    rememberReplay(false)
    await markChapterSeen('chapter4')
    const flags = save.progress?.flags ?? DEFAULT_FLAGS
    await setProgress({ checkpoint: 'chapter5', flags: { ...flags }, completed: false })
    setScene('chapter5')
  }, [markChapterSeen, save.progress?.flags, setProgress])

  const handleChapter5Complete = useCallback(async () => {
    audio.stopBgm(1200)
    setChapterReplay(false)
    rememberReplay(false)
    await markChapterSeen('chapter5')
    const flags = save.progress?.flags ?? DEFAULT_FLAGS
    await setProgress({ checkpoint: 'chapter6', flags: { ...flags }, completed: false })
    setScene('chapter6')
  }, [markChapterSeen, save.progress?.flags, setProgress])

  const handleChapter6Complete = useCallback(() => {
    audio.stopBgm(1200)
    setChapterReplay(false)
    rememberReplay(false)
    setViewEndingId(null)
    setScene('title')
  }, [])

  const handleStartChapter1 = useCallback(async () => {
    const checkpoint = save.progress?.checkpoint
    const replay =
      checkpoint === 'chapter1_done' ||
      Boolean(checkpoint?.startsWith('chapter2')) ||
      Boolean(checkpoint?.startsWith('chapter3')) ||
      Boolean(checkpoint?.startsWith('chapter4')) ||
      Boolean(checkpoint?.startsWith('chapter5')) ||
      Boolean(checkpoint?.startsWith('chapter6'))
    setChapterReplay(replay)
    rememberReplay(replay)
    const flags = flagsForChapterStart('chapter1', save.progress?.flags ?? DEFAULT_FLAGS)
    await setProgress({ checkpoint: 'chapter1', flags, completed: false })
    setScene('chapter1')
  }, [save.progress?.flags, save.progress?.checkpoint, setProgress])

  const handleStartChapter2 = useCallback(async () => {
    const checkpoint = save.progress?.checkpoint
    const replay =
      checkpoint === 'chapter2_done' ||
      Boolean(checkpoint?.startsWith('chapter3')) ||
      Boolean(checkpoint?.startsWith('chapter4')) ||
      Boolean(checkpoint?.startsWith('chapter5')) ||
      Boolean(checkpoint?.startsWith('chapter6'))
    setChapterReplay(replay)
    rememberReplay(replay)
    const flags = flagsForChapterStart('chapter2', save.progress?.flags ?? DEFAULT_FLAGS)
    await setProgress({ checkpoint: 'chapter2', flags, completed: false })
    setScene('chapter2')
  }, [save.progress?.flags, save.progress?.checkpoint, setProgress])

  const handleStartChapter3 = useCallback(async () => {
    const checkpoint = save.progress?.checkpoint
    const replay =
      checkpoint === 'chapter3_done' ||
      Boolean(checkpoint?.startsWith('chapter4')) ||
      Boolean(checkpoint?.startsWith('chapter5')) ||
      Boolean(checkpoint?.startsWith('chapter6'))
    setChapterReplay(replay)
    rememberReplay(replay)
    const flags = flagsForChapterStart('chapter3', save.progress?.flags ?? DEFAULT_FLAGS)
    await setProgress({ checkpoint: 'chapter3', flags, completed: false })
    setScene('chapter3')
  }, [save.progress?.flags, save.progress?.checkpoint, setProgress])

  const handleStartChapter4 = useCallback(async () => {
    const checkpoint = save.progress?.checkpoint
    const replay =
      checkpoint === 'chapter4_done' ||
      Boolean(checkpoint?.startsWith('chapter5')) ||
      Boolean(checkpoint?.startsWith('chapter6'))
    setChapterReplay(replay)
    rememberReplay(replay)
    const flags = flagsForChapterStart('chapter4', save.progress?.flags ?? DEFAULT_FLAGS)
    await setProgress({ checkpoint: 'chapter4', flags, completed: false })
    setScene('chapter4')
  }, [save.progress?.flags, save.progress?.checkpoint, setProgress])

  const handleStartChapter5 = useCallback(async () => {
    const checkpoint = save.progress?.checkpoint
    const replay = checkpoint === 'chapter5_done' || Boolean(checkpoint?.startsWith('chapter6'))
    setChapterReplay(replay)
    rememberReplay(replay)
    const flags = flagsForChapterStart('chapter5', save.progress?.flags ?? DEFAULT_FLAGS)
    await setProgress({ checkpoint: 'chapter5', flags, completed: false })
    setScene('chapter5')
  }, [save.progress?.flags, save.progress?.checkpoint, setProgress])

  const handleStartChapter6 = useCallback(async () => {
    const checkpoint = save.progress?.checkpoint
    const replay = checkpoint === 'chapter6_done'
    setChapterReplay(replay)
    rememberReplay(replay)
    const flags = flagsForChapterStart('chapter6', save.progress?.flags ?? DEFAULT_FLAGS)
    await setProgress({ checkpoint: 'chapter6', flags, completed: false })
    setScene('chapter6')
  }, [save.progress?.flags, save.progress?.checkpoint, setProgress])

  const handlePrologueExit = useCallback(() => {
    audio.stopBgm(800)
    setScene('title')
  }, [])

  const handleSaveCleared = useCallback(() => {
    clearDialogueHistory()
    setSettingsOpen(false)
    setAboutOpen(false)
    setScene('title')
  }, [clearDialogueHistory])

  const handleEndingReturn = useCallback(() => {
    setViewEndingId(null)
    setScene('title')
  }, [])

  const handleViewEnding = useCallback((ending: EndingId) => {
    setViewEndingId(ending)
    setScene('ending')
  }, [])

  const handleContextMenu = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null
    if (target?.closest('input, textarea, [contenteditable="true"]')) return
    event.preventDefault()
  }, [])

  if (status === 'loading') {
    return <BootScreen />
  }

  if (DEBUG_ENABLED && debugFireOpen) {
    return (
      <div className="app-shell">
        <FireControl
          mission={MISSIONS.training1}
          onFire={() => {
            setDebugFireOpen(false)
            setDebugPrologueStage('afterMission1')
            setScene('prologue')
          }}
        />
        <button
          type="button"
          className="debug-exit"
          onClick={() => setDebugFireOpen(false)}
        >
          DEBUG · 退出火控
        </button>
      </div>
    )
  }

  return (
    <div
      className={`app-shell ${save.settings.reduceMotion ? 'reduce-motion' : ''}`}
      onContextMenu={handleContextMenu}
    >
      {scene === 'title' ? (
        <TitleScene
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onStartChapter1={handleStartChapter1}
          onStartChapter2={handleStartChapter2}
          onStartChapter3={handleStartChapter3}
          onStartChapter4={handleStartChapter4}
          onStartChapter5={handleStartChapter5}
          onStartChapter6={handleStartChapter6}
          onViewEnding={handleViewEnding}
          onSettings={() => setSettingsOpen(true)}
          onAbout={() => setAboutOpen(true)}
          onAudioDiagnostics={() => setAudioDebugOpen(true)}
          debugUnlockAll={DEBUG_ENABLED}
        />
      ) : null}
      {scene === 'letter' ? <LetterScene onContinue={handleLetterContinue} /> : null}
      {scene === 'cinematic' ? <CinematicScene onDone={handleCinematicDone} /> : null}
      {scene === 'prologue' ? (
        <PrologueScene
          onComplete={handlePrologueComplete}
          onExitToTitle={handlePrologueExit}
          onOpenSettings={() => setSettingsOpen(true)}
          initialStageOverride={debugPrologueStage ?? undefined}
          canSkip={skipDialogue}
        />
      ) : null}
      {scene === 'chapter1' ? (
        <Chapter1Scene
          onComplete={handleChapter1Complete}
          onExitToTitle={handlePrologueExit}
          onOpenSettings={() => setSettingsOpen(true)}
          canSkip={skipDialogue}
        />
      ) : null}
      {scene === 'chapter2' ? (
        <Chapter2Scene
          onComplete={handleChapter2Complete}
          onExitToTitle={handlePrologueExit}
          onOpenSettings={() => setSettingsOpen(true)}
          canSkip={skipDialogue}
        />
      ) : null}
      {scene === 'chapter3' ? (
        <Chapter3Scene
          onComplete={handleChapter3Complete}
          onExitToTitle={handlePrologueExit}
          onOpenSettings={() => setSettingsOpen(true)}
          canSkip={skipDialogue}
        />
      ) : null}
      {scene === 'chapter4' ? (
        <Chapter4Scene
          onComplete={handleChapter4Complete}
          onExitToTitle={handlePrologueExit}
          onOpenSettings={() => setSettingsOpen(true)}
          canSkip={skipDialogue}
        />
      ) : null}
      {scene === 'chapter5' ? (
        <Chapter5Scene
          onComplete={handleChapter5Complete}
          onExitToTitle={handlePrologueExit}
          onOpenSettings={() => setSettingsOpen(true)}
          canSkip={skipDialogue}
        />
      ) : null}
      {scene === 'chapter6' ? (
        <Chapter6Scene
          onComplete={handleChapter6Complete}
          onExitToTitle={handlePrologueExit}
          onOpenSettings={() => setSettingsOpen(true)}
          canSkip={skipDialogue}
        />
      ) : null}
      {scene === 'ending' ? (
        <EndingScene
          endingId={viewEndingId ?? save.progress?.flags.chapter6Ending ?? 'uprising'}
          onReturn={handleEndingReturn}
        />
      ) : null}

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onCleared={handleSaveCleared}
      />
      <AboutPanel open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <AudioDiagnosticsPanel open={audioDebugOpen} onClose={() => setAudioDebugOpen(false)} />
      {DEBUG_ENABLED && scene === 'title' ? (
        <div className="debug-entry-stack">
          <button
            type="button"
            className="debug-entry"
            onClick={() => setDebugFireOpen(true)}
          >
            DEBUG · 第一关火控
          </button>
          <button
            type="button"
            className="debug-entry"
            onClick={handleStartChapter1}
          >
            DEBUG · 直接第1章
          </button>
          <button
            type="button"
            className="debug-entry"
            onClick={() => void unlockAll()}
          >
            DEBUG · 全解锁
          </button>
          <button
            type="button"
            className="debug-entry"
            onClick={() => setDebugPanelOpen(true)}
          >
            DEBUG · 旗标调整
          </button>
        </div>
      ) : null}
      {DEBUG_ENABLED ? (
        <DebugPanel open={debugPanelOpen} onClose={() => setDebugPanelOpen(false)} />
      ) : null}
      <div className="grain" aria-hidden="true" />
    </div>
  )
}
