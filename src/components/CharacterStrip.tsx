import type { CSSProperties } from 'react'
import { CHARACTERS, CREW_ORDER } from '../content/characters'
import type { SpeakerId } from '../game/types'
import { CharacterPortrait } from './CharacterPortrait'

interface CharacterStripProps {
  activeSpeaker?: SpeakerId | null
  talkedTo?: Set<SpeakerId> | SpeakerId[]
  onSelect?: (id: SpeakerId) => void
  disabled?: boolean
  layout?: 'vertical' | 'horizontal'
  ids?: SpeakerId[]
  nameOverrides?: Partial<Record<SpeakerId, { shortName?: string; role?: string }>>
}

export function CharacterStrip({
  activeSpeaker,
  talkedTo = [],
  onSelect,
  disabled = false,
  layout = 'vertical',
  ids = CREW_ORDER,
  nameOverrides,
}: CharacterStripProps) {
  const talked = talkedTo instanceof Set ? talkedTo : new Set(talkedTo)

  return (
    <div className={`character-strip ${layout}`}>
      {ids.map((id) => {
        const character = CHARACTERS[id]
        const override = nameOverrides?.[id]
        const displayName = override?.shortName ?? character.shortName
        const displayRole = override?.role ?? character.role
        const active = activeSpeaker === id
        return (
          <button
            key={id}
            type="button"
            className={`character-chip ${active ? 'is-active' : ''} ${talked.has(id) ? 'is-talked' : ''}`}
            onClick={() => onSelect?.(id)}
            disabled={disabled || !onSelect}
            title={`${character.name} · ${displayRole}`}
            style={{ '--speaker': character.color } as CSSProperties}
          >
            <CharacterPortrait id={id} size="small" />
            <span className="character-chip-copy">
              <span className="character-chip-name">{displayName}</span>
              <span className="character-chip-role">{displayRole}</span>
            </span>
            {talked.has(id) ? <span className="character-chip-check" aria-label="已交谈" /> : null}
          </button>
        )
      })}
    </div>
  )
}
