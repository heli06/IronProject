import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { CHARACTERS } from '../content/characters'
import { audio } from '../game/audio'
import { useDialogueHistory } from '../game/DialogueHistory'
import { useGameSave } from '../game/SaveContext'
import type { Script, ScriptLine, SpeakerId } from '../game/types'
import { StandeeStage } from './StandeeStage'

interface DialogueBoxProps {
  script: Script
  onComplete: () => void
  onLine?: (line: ScriptLine, index: number) => void
  variant?: 'stage' | 'overlay' | 'chat'
  active?: boolean
  hint?: string
  nameOverrides?: Partial<Record<SpeakerId, { name?: string; shortName?: string; role?: string }>>
}

const NO_STANDEE: SpeakerId[] = ['narrator', 'unknown', 'general', 'thomas', 'player']

const SPEED_MS = {
  slow: 58,
  normal: 30,
  fast: 13,
} as const

const RADIO_CUE =
  /(电台|无线电|电报|发报|电波|静电).{0,28}(响|杂音|发报|工作|拍出|滴答|噪声|中断|按紧)|发报[。，]|拍出了一封电报/

export function DialogueBox({
  script,
  onComplete,
  onLine,
  variant = 'stage',
  active = true,
  hint,
  nameOverrides,
}: DialogueBoxProps) {
  const { save } = useGameSave()
  const history = useDialogueHistory()
  const historyKeyRef = useRef<string | null>(null)
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(0)
  const [typing, setTyping] = useState(true)
  const frameRef = useRef<number | null>(null)
  const lastShownRef = useRef(0)
  const textRef = useRef<HTMLParagraphElement>(null)
  const line = script.lines[index]
  const chars = useMemo(() => (line ? Array.from(line.text) : []), [line])
  const character = line ? CHARACTERS[line.speaker] : CHARACTERS.narrator
  const sceneCast = useMemo<SpeakerId[]>(() => {
    const seen: SpeakerId[] = []
    for (const scriptLine of script.lines) {
      const speaker = scriptLine.speaker
      if (
        !speaker ||
        NO_STANDEE.includes(speaker) ||
        !CHARACTERS[speaker]?.portrait ||
        seen.includes(speaker)
      ) {
        continue
      }
      seen.push(speaker)
    }
    return seen
  }, [script.lines])
  const presentCast = useMemo<SpeakerId[]>(() => {
    if (!line) return []
    const lastAt = new Map<SpeakerId, number>()
    let npcLines = 0
    for (let i = 0; i <= index; i += 1) {
      const speaker = script.lines[i]?.speaker
      if (
        !speaker ||
        NO_STANDEE.includes(speaker) ||
        !CHARACTERS[speaker]?.portrait
      ) {
        continue
      }
      npcLines += 1
      lastAt.set(speaker, npcLines)
    }
    const cutoff = npcLines - 4
    return [...lastAt.keys()].filter(
      (speaker) => speaker === line.speaker || (lastAt.get(speaker) ?? 0) > cutoff,
    )
  }, [index, line, script.lines])

  useEffect(() => {
    setIndex(0)
    setShown(0)
    setTyping(true)
    historyKeyRef.current = null
  }, [script.id])

  useEffect(() => {
    if (!line) return
    lastShownRef.current = 0
    setShown(0)
    setTyping(true)
    onLine?.(line, index)
    if (textRef.current) textRef.current.scrollTop = 0

    const speed = SPEED_MS[save.settings.textSpeed] ?? SPEED_MS.normal
    const start = performance.now()
    const total = Array.from(line.text).length

    const step = (now: number) => {
      const count = Math.min(total, Math.max(0, Math.floor((now - start) / speed)))
      if (count !== lastShownRef.current) {
        lastShownRef.current = count
        setShown(count)
      }
      if (count < total) {
        frameRef.current = requestAnimationFrame(step)
      } else {
        setTyping(false)
        frameRef.current = null
      }
    }
    frameRef.current = requestAnimationFrame(step)
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, line, save.settings.textSpeed])

  useEffect(() => {
    if (!line) return
    const key = `${script.id}:${index}:${line.text}`
    if (historyKeyRef.current === key) return
    historyKeyRef.current = key
    const narration = line.speaker === 'narrator' || line.variant === 'narration'
    const speaker = narration
      ? '旁白'
      : nameOverrides?.[line.speaker]?.name ??
        CHARACTERS[line.speaker]?.name ??
        CHARACTERS[line.speaker]?.shortName ??
        '旁白'
    history.add(speaker, line.text, key)
  }, [history, index, line, nameOverrides, script.id])

  useEffect(() => {
    if (!line) return
    const radioSpeaker = line.speaker === 'general' || line.speaker === 'thomas'
    const radioLine = line.variant === 'radio' || radioSpeaker
    const radioCue = line.speaker === 'narrator' && RADIO_CUE.test(line.text)
    if (!radioLine && !radioCue) return
    audio.playSfx('static', {
      volume: radioLine ? 0.1 : 0.08,
      duration: radioLine ? 0.7 : 0.55,
    })
  }, [index, line])

  useEffect(() => {
    const element = textRef.current
    if (!element) return
    element.scrollTop = element.scrollHeight
  }, [shown])

  const advance = useCallback(() => {
    if (!line || history.open) return
    if (typing) {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
      frameRef.current = null
      lastShownRef.current = Array.from(line.text).length
      setShown(Array.from(line.text).length)
      setTyping(false)
      return
    }
    if (index + 1 < script.lines.length) {
      setIndex((value) => value + 1)
    } else {
      onComplete()
    }
  }, [history.open, index, line, onComplete, script.lines.length, typing])

  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== ' ' && event.key !== 'Enter') return
      if (document.querySelector('.modal-backdrop')) return
      const target = event.target as HTMLElement | null
      if (target && /^(INPUT|TEXTAREA|BUTTON|SELECT)$/.test(target.tagName)) return
      event.preventDefault()
      advance()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, advance])

  if (!line) return null

  const displayed = chars.slice(0, shown).join('')
  const override = nameOverrides?.[line.speaker]
  const speakerName = override?.name ?? (character.name || character.shortName)
  const speakerRole = override?.role ?? character.role
  const isNarration = line.speaker === 'narrator' || line.variant === 'narration'
  const isRadio = line.variant === 'radio' || line.speaker === 'general' || line.speaker === 'thomas'
  const standeeActive =
    isNarration || isRadio || line.speaker === 'player' ? null : line.speaker

  return (
    <>
      {variant !== 'overlay' ? (
        <StandeeStage
          cast={sceneCast}
          present={presentCast}
          active={standeeActive}
          variant={variant}
        />
      ) : null}
      <div
        className={`dialogue-wrap ${variant} ${isNarration ? 'is-narration' : ''}`}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.preventDefault()
          window.getSelection()?.removeAllRanges()
          advance()
        }}
        role="button"
        tabIndex={0}
        aria-label="点击继续对话"
        data-speaker={line.speaker}
      >
        <div
          className={`dialogue-box ${isNarration ? 'narration' : ''} ${isRadio ? 'radio' : ''}`}
          style={{ '--speaker': character.color } as CSSProperties}
        >
          <div className="dialogue-main">
            {!isNarration ? (
              <div className="dialogue-speaker-row">
                <span className="dialogue-speaker">{speakerName}</span>
                {speakerRole ? <span className="dialogue-role">{speakerRole}</span> : null}
                {isRadio ? <span className="radio-tag">无线电</span> : null}
              </div>
            ) : null}
            <p ref={textRef} className={`dialogue-text ${isRadio ? 'radio-text' : ''}`}>
              {displayed}
              {typing ? <span className="type-caret" /> : null}
            </p>
            <div className="dialogue-foot">
              <span className="dialogue-hint">{hint || (typing ? '点击显示整句' : '点击继续')}</span>
              {!typing ? <span className="dialogue-next" aria-hidden="true" /> : null}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
