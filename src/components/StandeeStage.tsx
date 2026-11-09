import type { CSSProperties } from 'react'
import { CHARACTERS } from '../content/characters'
import type { SpeakerId } from '../game/types'

interface StandeeStageProps {
  cast: SpeakerId[]
  present: SpeakerId[]
  active: SpeakerId | null
  variant?: 'stage' | 'overlay' | 'chat'
}

const MAX_STANDESS = 4

const SLOT_X: Record<number, number[]> = {
  1: [50],
  2: [33, 67],
  3: [22, 50, 78],
  4: [18, 39, 61, 82],
}

export function StandeeStage({ cast, present, active, variant = 'stage' }: StandeeStageProps) {
  const slots = cast
    .filter((id) => Boolean(CHARACTERS[id]?.portrait))
    .slice(0, MAX_STANDESS)
  if (!slots.length) return null

  return (
    <div className={`standee-stage standee-${variant} ${active ? 'has-active' : ''}`} aria-hidden="true">
      {slots.map((id, index) => {
        const character = CHARACTERS[id]
        const speaking = active === id
        const isPresent = present.includes(id)
        const positions = SLOT_X[slots.length] ?? SLOT_X[MAX_STANDESS]
        return (
          <div
            key={id}
            className={`standee ${speaking ? 'is-speaking' : 'is-listening'} ${isPresent ? '' : 'is-absent'}`}
            style={
              {
                '--speaker': character.color,
                '--slot-x': `${positions[index] ?? 50}%`,
              } as CSSProperties
            }
          >
            <img src={character.portrait} alt="" draggable={false} />
            <span className="standee-name">{character.shortName}</span>
          </div>
        )
      })}
    </div>
  )
}
