import { memo, type CSSProperties } from 'react'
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
  2: [36, 64],
  3: [28, 50, 72],
  4: [22, 40, 60, 78],
}

const SLOT_X_MOBILE: Record<number, number[]> = {
  1: [50],
  2: [32, 68],
  3: [26, 50, 74],
  4: [22, 40, 60, 78],
}

export const StandeeStage = memo(function StandeeStage({
  cast,
  present,
  active,
  variant = 'stage',
}: StandeeStageProps) {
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
        const mobilePositions = SLOT_X_MOBILE[slots.length] ?? SLOT_X_MOBILE[MAX_STANDESS]
        return (
          <div
            key={id}
            className={`standee ${speaking ? 'is-speaking' : 'is-listening'} ${isPresent ? '' : 'is-absent'}`}
            style={
              {
                '--speaker': character.color,
                '--slot-x': `${positions[index] ?? 50}%`,
                '--slot-x-mobile': `${mobilePositions[index] ?? 50}%`,
                '--standee-height-mobile': '34vh',
                '--standee-z': index + 1,
              } as CSSProperties
            }
          >
            <img src={character.portrait} alt="" draggable={false} />
          </div>
        )
      })}
    </div>
  )
})
