import { useEffect } from 'react'
import { audio } from '../game/audio'
import { useGameSave } from '../game/SaveContext'
import { buildEnding } from '../content/endings'
import type { EndingId } from '../game/types'

interface EndingSceneProps {
  endingId: EndingId
  onReturn: () => void
}

export function EndingScene({ endingId, onReturn }: EndingSceneProps) {
  const { save } = useGameSave()
  const flags = save.progress?.flags ?? {
    goodwill: 0,
    mariaSaved: false,
    hasPistol: false,
    luciaReported: false,
    mariaFate: 'unknown' as const,
    chapter4FiredBoth: false,
  }
  const ending = buildEnding(endingId, flags)

  useEffect(() => {
    audio.stopAmbience('wind')
    audio.startAmbience('hum')
    audio.playBgm('sad', { level: 0.58 })
  }, [])

  return (
    <section className="ending-page scene-root">
      <div className="ending-page-head">
        <div className="ending-kicker">{ending.kicker}</div>
        <h1 className="ending-page-title">{ending.title}</h1>
        <div className="ending-rule" />
        <div className="ending-sub">{ending.subtitle}</div>
        <div className="ending-sub">{ending.date}</div>
      </div>

      <div className="ending-page-body">
        <div className="ending-story">
          {ending.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <aside className="ending-news">
          <div className="ending-news-kicker">阿尔登日报 · 战后版</div>
          <h2>{ending.newspaperHeadline}</h2>
          {ending.newspaperParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </aside>

        <aside className="ending-fates">
          <div className="ending-fates-title">战后记录</div>
          <ul>
            {ending.fates.map((fate) => (
              <li key={fate}>{fate}</li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="ending-page-actions">
        <button type="button" className="btn btn-primary" onClick={onReturn}>
          返回标题
        </button>
      </div>
    </section>
  )
}
