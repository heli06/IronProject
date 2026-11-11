import { useEffect, useRef } from 'react'

interface SceneSubtitleTransitionProps {
  text: string
  onDone: () => void
}

export function SceneSubtitleTransition({ text, onDone }: SceneSubtitleTransitionProps) {
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const timer = window.setTimeout(() => doneRef.current(), 2200)
    return () => window.clearTimeout(timer)
  }, [text])

  return (
    <section className="scene-subtitle-transition" onClick={() => doneRef.current()}>
      <span>{text}</span>
    </section>
  )
}
