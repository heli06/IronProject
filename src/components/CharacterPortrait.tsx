import type { CSSProperties } from 'react'
import { CHARACTERS } from '../content/characters'
import type { SpeakerId } from '../game/types'

interface CharacterPortraitProps {
  id: SpeakerId
  size?: 'small' | 'medium' | 'large'
  className?: string
}

export function CharacterPortrait({ id, size = 'medium', className = '' }: CharacterPortraitProps) {
  const character = CHARACTERS[id]
  const style = { '--speaker': character.color } as CSSProperties

  return (
    <div className={`portrait-card portrait-${size} ${className}`} style={style}>
      {character.portrait ? (
        <img src={character.portrait} alt="" loading="lazy" draggable={false} />
      ) : (
        <div className="portrait-fallback" aria-hidden="true">
          <svg viewBox="0 0 80 100" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={`p-${id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--speaker)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#070605" stopOpacity="0.92" />
              </linearGradient>
            </defs>
            <rect width="80" height="100" fill={`url(#p-${id})`} />
            <circle cx="40" cy="37" r="15" fill="#070605" opacity="0.72" />
            <path d="M12 100c2-25 13-38 28-38s26 13 28 38z" fill="#070605" opacity="0.82" />
            <path d="M26 30c2-11 8-17 14-17s12 6 14 17" fill="none" stroke="var(--speaker)" strokeOpacity="0.5" strokeWidth="1" />
          </svg>
          <span className="portrait-initial">{character.shortName.slice(0, 1)}</span>
        </div>
      )}
      <span className="portrait-name">{character.shortName}</span>
    </div>
  )
}
