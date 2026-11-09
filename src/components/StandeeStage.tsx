import type { CSSProperties } from 'react'
import { CHARACTERS } from '../content/characters'
import type { SpeakerId } from '../game/types'

interface StandeeStageProps {
  cast: SpeakerId[]
  active: SpeakerId | null
  variant?: 'stage' | 'overlay' | 'chat'
}

const MAX_STANDESS = 4

export function StandeeStage({ cast, active, variant = 'stage' }: StandeeStageProps) {
  const visible = cast.filter((id) => Boolean(CHARACTERS[id]?.portrait))
  if (!visible.length) return null

  let shown = visible
  if (shown.length > MAX_STANDESS) {
    const activeFirst = active && shown.includes(active) ? [active] : []
    const rest = shown.filter((id) => id !== active).slice(-(MAX_STANDESS - activeFirst.length))
    shown = [...activeFirst, ...rest]
  }

  return (
    <div className={`standee-stage standee-${variant} ${active ? 'has-active' : ''}`} aria-hidden="true">
      {shown.map((id) => {
        const character = CHARACTERS[id]
        const speaking = active === id
        return (
          <div
            key={id}
            className={`standee ${speaking ? 'is-speaking' : 'is-listening'}`}
            style={{ '--speaker': character.color } as CSSProperties}
          >
            <img src={character.portrait} alt="" draggable={false} />
            <span className="standee-name">{character.shortName}</span>
          </div>
        )
      })}
    </div>
  )
}
