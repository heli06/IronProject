import { useEffect, useState } from 'react'
import { audio } from '../game/audio'
import { ASSIGNMENT_LETTER } from '../content/files'
import { PaperContent } from '../components/PaperView'

export function LetterScene({ onContinue }: { onContinue: () => void }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    audio.playSfx('papers', { volume: 0.7, duration: 1.05 })
  }, [])

  const handleContinue = () => {
    if (leaving) return
    audio.playSfx('button', { volume: 0.7 })
    setLeaving(true)
    window.setTimeout(onContinue, 420)
  }

  return (
    <section className={`letter-scene scene-root ${leaving ? 'is-leaving' : ''}`}>
      <div className="letter-lamp" aria-hidden="true" />
      <div className="letter-topline">
        <span>阿尔登王国陆军部</span>
        <span>内附分配命令 · 请妥善保管</span>
      </div>
      <div className="paper-scroll">
        <PaperContent doc={ASSIGNMENT_LETTER} />
      </div>
      <div className="letter-actions">
        <button type="button" className="btn btn-primary letter-continue" onClick={handleContinue}>
          继续
        </button>
        <span className="paper-hint">阅读后，前往铁巢报到</span>
      </div>
    </section>
  )
}
