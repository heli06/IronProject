import { useCallback, useEffect, useState, type MouseEvent } from 'react'
import { useGameSave } from './game/SaveContext'
import { audio } from './game/audio'
import { DEFAULT_FLAGS } from './game/save'
import type { SceneId } from './game/types'
import { BootScreen } from './components/BootScreen'
import { TitleScene } from './scenes/TitleScene'
import { LetterScene } from './scenes/LetterScene'
import { CinematicScene } from './scenes/CinematicScene'
import { PrologueScene } from './scenes/PrologueScene'
import { EndingScene } from './scenes/EndingScene'
import { SettingsPanel } from './components/SettingsPanel'
import { AboutPanel } from './components/AboutPanel'
import { FireControl } from './components/FireControl'
import { MISSIONS } from './content/missions'

const DEBUG_ENABLED =
  import.meta.env.DEV &&
  new URLSearchParams(window.location.search).get('debug') === '1'

export function App() {
  const { status, save, startNewGame, setProgress } = useGameSave()
  const [scene, setScene] = useState<SceneId>('title')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [debugFireOpen, setDebugFireOpen] = useState(false)

  useEffect(() => {
    const unlock = () => audio.unlock()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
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
    if (scene === 'title') {
      audio.startAmbience('hum')
      audio.stopAmbience('wind')
      audio.playBgm('city', { level: 0.74 })
    } else if (scene === 'letter') {
      audio.stopAmbience('wind')
      audio.startAmbience('hum')
      audio.stopBgm(900)
    } else if (scene === 'cinematic') {
      audio.stopBgm(650)
      audio.startAmbience('wind')
      audio.startAmbience('hum')
    } else if (scene === 'prologue') {
      audio.stopAmbience('wind')
      audio.startAmbience('hum')
    }
  }, [scene])

  const handleStartNew = useCallback(async () => {
    await startNewGame()
    setScene('letter')
  }, [startNewGame])

  const handleContinue = useCallback(() => {
    const checkpoint = save.progress?.checkpoint
    if (!checkpoint || checkpoint === 'completed') {
      setScene('title')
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
    setScene('ending')
  }, [])

  const handlePrologueExit = useCallback(() => {
    setScene('title')
  }, [])

  const handleSaveCleared = useCallback(() => {
    setSettingsOpen(false)
    setAboutOpen(false)
    setScene('title')
  }, [])

  const handleEndingReturn = useCallback(() => {
    setScene('title')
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
          onFire={() => setDebugFireOpen(false)}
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
          onSettings={() => setSettingsOpen(true)}
          onAbout={() => setAboutOpen(true)}
        />
      ) : null}
      {scene === 'letter' ? <LetterScene onContinue={handleLetterContinue} /> : null}
      {scene === 'cinematic' ? <CinematicScene onDone={handleCinematicDone} /> : null}
      {scene === 'prologue' ? (
        <PrologueScene
          onComplete={handlePrologueComplete}
          onExitToTitle={handlePrologueExit}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      ) : null}
      {scene === 'ending' ? <EndingScene onReturn={handleEndingReturn} /> : null}

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onCleared={handleSaveCleared}
      />
      <AboutPanel open={aboutOpen} onClose={() => setAboutOpen(false)} />
      {DEBUG_ENABLED && scene === 'title' ? (
        <button
          type="button"
          className="debug-entry"
          onClick={() => setDebugFireOpen(true)}
        >
          DEBUG · 第一关火控
        </button>
      ) : null}
      <div className="grain" aria-hidden="true" />
    </div>
  )
}
