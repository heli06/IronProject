export const IQIYI_SAVE_KEY = 'lumimaker-sdk:save:beneath-the-turret'

type NativeCallback = (
  module: string,
  method: string,
  params: Record<string, string>,
  callback: (data: unknown, error?: unknown) => void,
) => void

interface NativeBridge {
  invoke?: (...args: unknown[]) => unknown
  postMessage?: (...args: unknown[]) => unknown
}

declare global {
  interface Window {
    iqiyi?: {
      nativeCallback?: NativeCallback
    }
    webkit?: {
      messageHandlers?: Record<string, NativeBridge | undefined>
    }
    __$$$_native_call_?: NativeBridge
  }
}

export interface StorageResult {
  value: string
}

function readLocal(key: string): string {
  try {
    return window.localStorage?.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function writeLocal(key: string, value: string): void {
  try {
    window.localStorage?.setItem(key, value)
  } catch {
    // 存储不可用时保持静默，业务侧仍可继续运行。
  }
}

function hasNativeBridge(): boolean {
  if (typeof window === 'undefined') return false
  const iosBridge = window.webkit?.messageHandlers?.__$$$_native_call_
  const androidBridge = window.__$$$_native_call_
  return Boolean(
    iosBridge ||
      (androidBridge && typeof androidBridge.invoke === 'function'),
  )
}

export function isMainFrame(): boolean {
  try {
    return typeof window !== 'undefined' && window.top === window.self
  } catch {
    return false
  }
}

export interface IqiyiDiagnostics {
  hasJSSDK: boolean
  hasNativeCallback: boolean
  hasNativeBridge: boolean
  mainFrame: boolean
  isIqiyi: boolean
}

export function getIqiyiDiagnostics(): IqiyiDiagnostics {
  const hasJSSDK = typeof window !== 'undefined' && typeof window.iqiyi === 'object'
  const hasNativeCallback =
    typeof window !== 'undefined' && typeof window.iqiyi?.nativeCallback === 'function'
  const nativeBridge = hasNativeBridge()
  return {
    hasJSSDK,
    hasNativeCallback,
    hasNativeBridge: nativeBridge,
    mainFrame: isMainFrame(),
    isIqiyi: hasNativeCallback && nativeBridge,
  }
}

export function isIqiyiEnvironment(): boolean {
  return typeof window !== 'undefined' &&
    typeof window.iqiyi?.nativeCallback === 'function' &&
    hasNativeBridge()
}

export const IQIYI_STORAGE_TIMEOUT_MS = 1500

export function iqiyiStorageGet(key: string): Promise<StorageResult> {
  return new Promise((resolve) => {
    let settled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const finish = (result: StorageResult) => {
      if (settled) return
      settled = true
      if (timer !== undefined) clearTimeout(timer)
      resolve(result)
    }
    const fromLocal = () => finish({ value: readLocal(key) })

    if (!isIqiyiEnvironment()) {
      fromLocal()
      return
    }

    // 低版本可能只有 Bridge 但没有 Storage 能力，且不回调；不能让启动流程无限等待。
    timer = setTimeout(fromLocal, IQIYI_STORAGE_TIMEOUT_MS)

    try {
      window.iqiyi!.nativeCallback!('Storage', 'get', { key }, (data, error) => {
        if (error) {
          fromLocal()
          return
        }
        const value = (data as { value?: unknown } | null)?.value
        if (typeof value === 'string' && value) {
          finish({ value })
          return
        }
        fromLocal()
      })
    } catch {
      fromLocal()
    }
  })
}

export function iqiyiStorageSet(key: string, value: string): Promise<StorageResult> {
  return new Promise((resolve) => {
    let settled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const finish = (result: StorageResult) => {
      if (settled) return
      settled = true
      if (timer !== undefined) clearTimeout(timer)
      resolve(result)
    }
    const toLocal = () => {
      writeLocal(key, value)
      finish({ value })
    }

    if (!isIqiyiEnvironment()) {
      toLocal()
      return
    }

    timer = setTimeout(toLocal, IQIYI_STORAGE_TIMEOUT_MS)

    try {
      window.iqiyi!.nativeCallback!('Storage', 'set', { key, value }, (data, error) => {
        if (error) {
          toLocal()
          return
        }
        const written = (data as { value?: unknown } | null)?.value
        finish({ value: typeof written === 'string' ? written : value })
      })
    } catch {
      toLocal()
    }
  })
}
