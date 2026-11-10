import { useEffect } from 'react'

interface SceneSubtitleTransitionProps {
  text: string
  onDone: () => void
}

export function SceneSubtitleTransition({ text, onDone }: SceneSubtitleTransitionProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 2200)
    return () => window.clearTimeout(timer)
  }, [onDone])

  return (
    <section className="scene-subtitle-transition" onClick={onDone}>
      <span>{text}</span>
    </section>
  )
}
