import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  IQIYI_SAVE_KEY,
  IQIYI_STORAGE_TIMEOUT_MS,
  iqiyiStorageGet,
  iqiyiStorageSet,
  isIqiyiEnvironment,
} from '../src/game/iqiyi'

type NativeCallback = (
  module: string,
  method: string,
  params: Record<string, string>,
  callback: (data: unknown, error?: unknown) => void,
) => void

class MemoryStorage {
  private map = new Map<string, string>()

  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null
  }

  setItem(key: string, value: string): void {
    this.map.set(key, String(value))
  }

  removeItem(key: string): void {
    this.map.delete(key)
  }
}

function setWindow(nativeCallback?: NativeCallback): MemoryStorage {
  const localStorage = new MemoryStorage()
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: {
      localStorage,
      ...(nativeCallback
        ? {
            iqiyi: { nativeCallback },
            __$$$_native_call_: { invoke: () => undefined },
          }
        : {}),
    },
  })
  return localStorage
}

afterEach(() => {
  vi.useRealTimers()
  delete (globalThis as { window?: unknown }).window
})

describe('爱奇艺 Storage 适配', () => {
  it('没有 Bridge 时使用 localStorage', async () => {
    const local = setWindow()
    expect(isIqiyiEnvironment()).toBe(false)

    await iqiyiStorageSet(IQIYI_SAVE_KEY, 'local-value')
    expect(local.getItem(IQIYI_SAVE_KEY)).toBe('local-value')
    await expect(iqiyiStorageGet(IQIYI_SAVE_KEY)).resolves.toEqual({ value: 'local-value' })
  })

  it('Bridge 返回非空值时优先使用 Native Storage', async () => {
    const local = setWindow((module, method, _params, callback) => {
      expect(module).toBe('Storage')
      expect(method).toBe('get')
      callback({ value: 'native-value' })
    })
    local.setItem(IQIYI_SAVE_KEY, 'legacy-value')
    expect(isIqiyiEnvironment()).toBe(true)

    await expect(iqiyiStorageGet(IQIYI_SAVE_KEY)).resolves.toEqual({ value: 'native-value' })
  })

  it('Bridge 返回空值时读取 localStorage 兼容旧数据', async () => {
    const local = setWindow((_module, _method, _params, callback) => callback({ value: '' }))
    local.setItem(IQIYI_SAVE_KEY, 'legacy-value')

    await expect(iqiyiStorageGet(IQIYI_SAVE_KEY)).resolves.toEqual({ value: 'legacy-value' })
  })

  it('Bridge 报错或抛错时降级 localStorage', async () => {
    const local = setWindow((_module, _method, _params, callback) => callback(null, new Error('unsupported')))
    local.setItem(IQIYI_SAVE_KEY, 'legacy-value')
    await expect(iqiyiStorageGet(IQIYI_SAVE_KEY)).resolves.toEqual({ value: 'legacy-value' })

    setWindow(() => {
      throw new Error('bridge down')
    })
    await expect(iqiyiStorageGet(IQIYI_SAVE_KEY)).resolves.toEqual({ value: '' })
  })

  it('Bridge 写入成功时不重复写 localStorage；失败时降级写入', async () => {
    const nativeSet = vi.fn(
      (_module: string, _method: string, _params: Record<string, string>, callback: (data: unknown, error?: unknown) => void) => {
        callback({ value: 'native-write' })
      },
    )
    const local = setWindow(nativeSet)

    await expect(iqiyiStorageSet(IQIYI_SAVE_KEY, 'native-write')).resolves.toEqual({ value: 'native-write' })
    expect(nativeSet).toHaveBeenCalledWith('Storage', 'set', { key: IQIYI_SAVE_KEY, value: 'native-write' }, expect.any(Function))
    expect(local.getItem(IQIYI_SAVE_KEY)).toBeNull()

    const fallback = setWindow((_module, _method, _params, callback) => callback(null, new Error('unsupported')))
    await iqiyiStorageSet(IQIYI_SAVE_KEY, 'fallback-write')
    expect(fallback.getItem(IQIYI_SAVE_KEY)).toBe('fallback-write')
  })

  it('Bridge 一直不回调时超时降级 localStorage', async () => {
    const local = setWindow(() => undefined)
    local.setItem(IQIYI_SAVE_KEY, 'legacy-value')
    vi.useFakeTimers()

    const getPromise = iqiyiStorageGet(IQIYI_SAVE_KEY)
    await vi.advanceTimersByTimeAsync(IQIYI_STORAGE_TIMEOUT_MS)
    await expect(getPromise).resolves.toEqual({ value: 'legacy-value' })

    const writeTarget = setWindow(() => undefined)
    const setPromise = iqiyiStorageSet(IQIYI_SAVE_KEY, 'timeout-write')
    await vi.advanceTimersByTimeAsync(IQIYI_STORAGE_TIMEOUT_MS)
    await expect(setPromise).resolves.toEqual({ value: 'timeout-write' })
    expect(writeTarget.getItem(IQIYI_SAVE_KEY)).toBe('timeout-write')
  })
})
