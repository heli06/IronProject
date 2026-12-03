import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { UI_COPY } from '../content/copy'

export interface DialogueHistoryEntry {
  id: number
  key?: string
  speaker: string
  text: string
}

export const DIALOGUE_HISTORY_LIMIT = 20

export function appendDialogueHistory(
  entries: DialogueHistoryEntry[],
  entry: DialogueHistoryEntry,
  limit = DIALOGUE_HISTORY_LIMIT,
): DialogueHistoryEntry[] {
  const last = entries[entries.length - 1]
  if (entry.key && last?.key === entry.key) return entries
  return [...entries, entry].slice(-limit)
}

interface DialogueHistoryValue {
  entries: DialogueHistoryEntry[]
  open: boolean
  openHistory: () => void
  closeHistory: () => void
  add: (speaker: string, text: string, key?: string) => void
  clear: () => void
}

const DialogueHistoryContext = createContext<DialogueHistoryValue | null>(null)

export function DialogueHistoryProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<DialogueHistoryEntry[]>([])
  const [open, setOpen] = useState(false)
  const nextIdRef = useRef(1)

  const add = useCallback((speaker: string, text: string, key?: string) => {
    setEntries((current) =>
      appendDialogueHistory(current, {
        id: nextIdRef.current++,
        key,
        speaker,
        text,
      }),
    )
  }, [])

  const openHistory = useCallback(() => setOpen(true), [])
  const closeHistory = useCallback(() => setOpen(false), [])
  const clear = useCallback(() => {
    setEntries([])
    setOpen(false)
  }, [])

  const value = useMemo<DialogueHistoryValue>(
    () => ({ entries, open, openHistory, closeHistory, add, clear }),
    [add, clear, closeHistory, entries, open, openHistory],
  )

  return (
    <DialogueHistoryContext.Provider value={value}>
      {children}
      <DialogueHistoryPanel />
    </DialogueHistoryContext.Provider>
  )
}

function useDialogueHistoryValue(): DialogueHistoryValue {
  const value = useContext(DialogueHistoryContext)
  if (!value) throw new Error('useDialogueHistory 必须在 DialogueHistoryProvider 内使用')
  return value
}

export function useDialogueHistory(): DialogueHistoryValue {
  return useDialogueHistoryValue()
}

function DialogueHistoryPanel() {
  const { entries, open, closeHistory } = useDialogueHistoryValue()
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [entries, open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeHistory()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeHistory, open])

  if (!open) return null

  return (
    <div
      className="dialogue-history-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="最近对话"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <section className="dialogue-history-panel">
        <header className="dialogue-history-header">
          <div>
            <div className="dialogue-history-kicker">LOG / 对话记录</div>
            <h2>最近对话</h2>
          </div>
          <button type="button" className="btn btn-small" onClick={closeHistory}>
            关闭
          </button>
        </header>

        <div className="dialogue-history-list" ref={listRef}>
          {entries.length === 0 ? (
            <p className="dialogue-history-empty">还没有对话记录。</p>
          ) : (
            entries.map((entry) => (
              <div className="dialogue-history-row" key={entry.id}>
                <div className="dialogue-history-speaker">{entry.speaker}</div>
                <p>{entry.text}</p>
              </div>
            ))
          )}
        </div>

        <footer className="dialogue-history-footer">
          最多保留最近 {DIALOGUE_HISTORY_LIMIT} 条，{UI_COPY.dialogueHistorySuffix}
        </footer>
      </section>
    </div>
  )
}

export function DialogueHistoryButton() {
  const { entries, openHistory } = useDialogueHistoryValue()
  return (
    <button
      type="button"
      className="btn btn-small dialogue-history-trigger"
      onClick={openHistory}
      aria-label="查看最近对话"
      title="查看最近对话"
    >
      记录{entries.length > 0 ? ` ${entries.length}` : ''}
    </button>
  )
}
