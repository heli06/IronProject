import type { CSSProperties } from 'react'
import { CHARACTERS } from '../content/characters'
import type { SpeakerId } from '../game/types'

interface StandeeStageProps {
  cast: SpeakerId[]
  present: SpeakerId[]
  active: SpeakerId | null
  variant?: 'stage' | 'overlay' | 'chat'
  nameOverrides?: Partial<Record<SpeakerId, { shortName?: string }>>
}

const MAX_STANDESS = 4

const SLOT_X: Record<number, number[]> = {
  1: [50],
  2: [33, 67],
  3: [22, 50, 78],
  4: [18, 39, 61, 82],
}

// 各原图取景不同，按头部占比单独校准；不做整体高度拉伸
const STANDEE_SCALE: Partial<Record<SpeakerId, number>> = {
  alvaro: 0.86,
  lucia: 0.94,
  carlos: 1,
  emilio: 1,
}

export function StandeeStage({
  cast,
  present,
  active,
  variant = 'stage',
  nameOverrides,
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
        return (
          <div
            key={id}
            className={`standee ${speaking ? 'is-speaking' : 'is-listening'} ${isPresent ? '' : 'is-absent'}`}
            style={
              {
                '--speaker': character.color,
                '--slot-x': `${positions[index] ?? 50}%`,
                '--standee-scale': STANDEE_SCALE[id] ?? 1,
              } as CSSProperties
            }
          >
            <img src={character.portrait} alt="" draggable={false} />
            <span className="standee-name">
              {nameOverrides?.[id]?.shortName ?? character.shortName}
            </span>
          </div>
        )
      })}
    </div>
  )
}
