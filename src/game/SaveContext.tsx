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
import { audio } from './audio'
import {
  clampPlotSkipCharges,
  copyMeta,
  createDefaultSave,
  createPlatformSaveStore,
  createProgress,
  decodeSaveCode,
  downloadSaveFile,
  encodeSaveCode,
  parseImport,
  toSaveError,
  type SaveStore,
} from './save'
import { initPlatform, resetPlatformInit } from './platform'
import { isIqiyiEnvironment } from './iqiyi'
import type {
  Checkpoint,
  EndingId,
  Progress,
  SaveData,
  Settings,
  StoryChapterId,
  StoryMeta,
} from './types'

export interface BootResult {
  save: SaveData
  canSave: boolean
  error: string | null
  store: SaveStore | null
}

let bootPromise: Promise<BootResult> | null = null

async function boot(): Promise<BootResult> {
  const platform = await initPlatform()
  if (!platform.ready) {
    return {
      save: createDefaultSave(),
      canSave: false,
      error: platform.error || '运行环境初始化失败，进度不会保存',
      store: null,
    }
  }
  if (!platform.loggedIn) {
    return {
      save: createDefaultSave(),
      canSave: false,
      error: '未登录，进度不会保存。可在幻光内登录后重试。',
      store: createPlatformSaveStore(),
    }
  }

  const store = createPlatformSaveStore()
  try {
    const loaded = await store.load()
    return {
      save: loaded ?? createDefaultSave(),
      canSave: true,
      error: null,
      store,
    }
  } catch (error) {
    const info = toSaveError(error)
    return {
      save: createDefaultSave(),
      canSave: false,
      error: `存档读取失败：${info.message}。为避免覆盖云端进度，本次不会自动保存。`,
      store,
    }
  }
}

export const BOOT_TIMEOUT_MS = 3000

function bootTimeoutResult(): BootResult {
  return {
    save: createDefaultSave(),
    canSave: false,
    error: '读取存档超时，已以临时进度启动。为避免覆盖已有存档，本次不会自动保存。',
    store: null,
  }
}

function bootWithTimeout(): Promise<BootResult> {
  if (!isIqiyiEnvironment()) return boot()

  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(bootTimeoutResult()), BOOT_TIMEOUT_MS)
    boot().then(
      (result) => {
        clearTimeout(timer)
        resolve(result)
      },
      () => {
        clearTimeout(timer)
        resolve(bootTimeoutResult())
      },
    )
  })
}

function getBoot(): Promise<BootResult> {
  if (!bootPromise) bootPromise = bootWithTimeout()
  return bootPromise
}

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  textarea.remove()
}

export interface SaveContextValue {
  save: SaveData
  status: 'loading' | 'ready'
  canSave: boolean
  error: string | null
  saving: boolean
  lastSavedAt: number
  updateSettings: (patch: Partial<Settings>) => void
  setProgress: (progress: Progress | null, options?: { persist?: boolean }) => Promise<void>
  markChapterSeen: (chapter: StoryChapterId) => Promise<void>
  recordEnding: (ending: EndingId) => Promise<void>
  setPlotSkipCharges: (charges: number) => Promise<void>
  unlockAll: () => Promise<void>
  startNewGame: () => Promise<void>
  clearProgress: () => Promise<void>
  clearSave: () => Promise<void>
  retryLoad: () => Promise<void>
  importText: (text: string) => Promise<void>
  importCode: (code: string) => Promise<void>
  exportFile: () => void
  copySaveCode: () => Promise<void>
  dismissError: () => void
}

const SaveContext = createContext<SaveContextValue | null>(null)

export function SaveProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<SaveData>(() => createDefaultSave())
  const [status, setStatus] = useState<'loading' | 'ready'>('loading')
  const [canSave, setCanSaveState] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState(0)

  const saveRef = useRef(save)
  const storeRef = useRef<SaveStore | null>(null)
  const canSaveRef = useRef(false)
  const writeChainRef = useRef<Promise<void>>(Promise.resolve())
  const settingsTimerRef = useRef<number | null>(null)

  const commit = useCallback((next: SaveData) => {
    saveRef.current = next
    setSave(next)
  }, [])

  const setCanSave = useCallback((value: boolean) => {
    canSaveRef.current = value
    setCanSaveState(value)
  }, [])

  const applyBootResult = useCallback(
    (result: BootResult) => {
      storeRef.current = result.store
      setCanSave(result.canSave)
      setError(result.error)
      commit(result.save)
      audio.applySettings(result.save.settings)
      setStatus('ready')
    },
    [commit, setCanSave],
  )

  useEffect(() => {
    let alive = true
    getBoot().then((result) => {
      if (!alive) return
      applyBootResult(result)
    })
    return () => {
      alive = false
      if (settingsTimerRef.current) window.clearTimeout(settingsTimerRef.current)
    }
  }, [applyBootResult])

  const enqueueWrite = useCallback(
    (next: SaveData): Promise<void> => {
      if (!canSaveRef.current || !storeRef.current) return Promise.resolve()
      const store = storeRef.current
      const run = writeChainRef.current
        .catch(() => undefined)
        .then(async () => {
          setSaving(true)
          await store.save(next)
          setLastSavedAt(Date.now())
          setSaving(false)
          setError(null)
        })
        .catch((err) => {
          setSaving(false)
          const info = toSaveError(err)
          setError(`保存失败：${info.message}`)
          throw err
        })
      writeChainRef.current = run.catch(() => undefined)
      return run
    },
    [],
  )

  const persist = useCallback(
    (next: SaveData): Promise<void> => {
      if (settingsTimerRef.current) {
        window.clearTimeout(settingsTimerRef.current)
        settingsTimerRef.current = null
      }
      return enqueueWrite(next)
    },
    [enqueueWrite],
  )

  const scheduleSettingsWrite = useCallback(() => {
    if (!canSaveRef.current) return
    if (settingsTimerRef.current) window.clearTimeout(settingsTimerRef.current)
    settingsTimerRef.current = window.setTimeout(() => {
      settingsTimerRef.current = null
      void enqueueWrite(saveRef.current)
    }, 600)
  }, [enqueueWrite])

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      const next: SaveData = {
        ...saveRef.current,
        settings: { ...saveRef.current.settings, ...patch },
        savedAt: Date.now(),
      }
      commit(next)
      audio.applySettings(next.settings)
      scheduleSettingsWrite()
    },
    [commit, scheduleSettingsWrite],
  )

  const setProgress = useCallback(
    async (progress: Progress | null, options: { persist?: boolean } = {}) => {
      const nextProgress =
        progress === null
          ? null
          : {
              ...progress,
              endings: progress.endings ?? saveRef.current.progress?.endings ?? [],
            }
      const next: SaveData = {
        ...saveRef.current,
        progress: nextProgress,
        savedAt: Date.now(),
      }
      commit(next)
      if (options.persist !== false) await persist(next)
    },
    [commit, persist],
  )

  const persistMeta = useCallback(
    async (meta: StoryMeta) => {
      const next: SaveData = {
        ...saveRef.current,
        meta,
        savedAt: Date.now(),
      }
      commit(next)
      await persist(next)
    },
    [commit, persist],
  )

  const markChapterSeen = useCallback(
    async (chapter: StoryChapterId) => {
      const current = saveRef.current.meta
      const nextMeta = copyMeta(current)
      nextMeta.seenChapters[chapter] = true
      if (chapter === 'chapter6') nextMeta.hasCompletedStory = true
      await persistMeta(nextMeta)
    },
    [persistMeta],
  )

  const recordEnding = useCallback(
    async (ending: EndingId) => {
      const nextMeta = copyMeta(saveRef.current.meta)
      nextMeta.hasCompletedStory = true
      nextMeta.endings = Array.from(new Set([...nextMeta.endings, ending]))
      for (const chapter of Object.keys(nextMeta.seenChapters) as StoryChapterId[]) {
        nextMeta.seenChapters[chapter] = true
      }
      await persistMeta(nextMeta)
    },
    [persistMeta],
  )

  const setPlotSkipCharges = useCallback(
    async (charges: number) => {
      const nextMeta = copyMeta(saveRef.current.meta)
      nextMeta.plotSkipCharges = clampPlotSkipCharges(charges)
      await persistMeta(nextMeta)
    },
    [persistMeta],
  )

  const unlockAll = useCallback(async () => {
    const nextMeta = copyMeta(saveRef.current.meta)
    nextMeta.hasCompletedStory = true
    nextMeta.endings = ['celebrated', 'conquered', 'uprising']
    for (const chapter of Object.keys(nextMeta.seenChapters) as StoryChapterId[]) {
      nextMeta.seenChapters[chapter] = true
    }
    await persistMeta(nextMeta)
  }, [persistMeta])

  const startNewGame = useCallback(async () => {
    const progress = createProgress('letter')
    progress.endings = saveRef.current.progress?.endings ?? saveRef.current.meta.endings
    await setProgress(progress)
  }, [setProgress])

  const clearProgress = useCallback(async () => {
    await setProgress(null)
  }, [setProgress])

  const clearSave = useCallback(async () => {
    const next = createDefaultSave(saveRef.current.meta)
    commit(next)
    audio.applySettings(next.settings)
    await persist(next)
  }, [commit, persist])

  const retryLoad = useCallback(async () => {
    setStatus('loading')
    setError(null)
    resetPlatformInit()
    bootPromise = null
    try {
      await initPlatform()
    } catch {
      // boot 会给出更准确的结果
    }
    const result = await getBoot()
    applyBootResult(result)
  }, [applyBootResult])

  const importText = useCallback(
    async (text: string) => {
      const imported = parseImport(text)
      commit(imported)
      audio.applySettings(imported.settings)
      await persist(imported)
    },
    [commit, persist],
  )

  const importCode = useCallback(
    async (code: string) => {
      const imported = decodeSaveCode(code)
      commit(imported)
      audio.applySettings(imported.settings)
      await persist(imported)
    },
    [commit, persist],
  )

  const exportFile = useCallback(() => {
    downloadSaveFile(saveRef.current)
  }, [])

  const copySaveCode = useCallback(async () => {
    await copyText(encodeSaveCode(saveRef.current))
  }, [])

  const dismissError = useCallback(() => setError(null), [])

  const value = useMemo<SaveContextValue>(
    () => ({
      save,
      status,
      canSave,
      error,
      saving,
      lastSavedAt,
      updateSettings,
      setProgress,
      markChapterSeen,
      recordEnding,
      setPlotSkipCharges,
      unlockAll,
      startNewGame,
      clearProgress,
      clearSave,
      retryLoad,
      importText,
      importCode,
      exportFile,
      copySaveCode,
      dismissError,
    }),
    [
      save,
      status,
      canSave,
      error,
      saving,
      lastSavedAt,
      updateSettings,
      setProgress,
      markChapterSeen,
      recordEnding,
      setPlotSkipCharges,
      unlockAll,
      startNewGame,
      clearProgress,
      clearSave,
      retryLoad,
      importText,
      importCode,
      exportFile,
      copySaveCode,
      dismissError,
    ],
  )

  return <SaveContext.Provider value={value}>{children}</SaveContext.Provider>
}

export function useGameSave(): SaveContextValue {
  const value = useContext(SaveContext)
  if (!value) throw new Error('useGameSave 必须在 SaveProvider 内使用')
  return value
}

export function checkpointFromProgress(progress: Progress | null): Checkpoint | null {
  return progress?.checkpoint ?? null
}
