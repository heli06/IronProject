import { afterEach, describe, expect, it, vi } from 'vitest'
import { showRewardAd } from '../src/game/iqiyiAd'
import { createDefaultSave, normalizeSave } from '../src/game/save'

type Callback = (data: unknown, error?: unknown) => void
type NativeCallback = (
  module: string,
  method: string,
  params: Record<string, unknown>,
  callback: Callback,
) => void

function setWindow(nativeCallback?: NativeCallback, mainFrame = true): void {
  const win: Record<string, unknown> = { localStorage: undefined }
  if (nativeCallback) {
    win.iqiyi = { nativeCallback }
    win.__$$$_native_call_ = { invoke: () => undefined }
  }
  win.self = win
  win.top = mainFrame ? win : {}
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: win,
  })
}

afterEach(() => {
  delete (globalThis as { window?: unknown }).window
})

describe('爱奇艺激励广告桥接', () => {
  it('仅在成功码 1001 时返回奖励', async () => {
    const codes: Array<[unknown, string]> = [
      [1001, 'rewarded'],
      [1002, 'noReward'],
      [1003, 'loadFailed'],
      ['exception', 'exception'],
    ]

    for (const [code, expected] of codes) {
      setWindow((_module, _method, _params, callback) => callback({ code, message: 'test' }))
      const result = await showRewardAd()
      expect(result.code === 1001 ? 'rewarded' : result.code === 1002 ? 'noReward' : result.code === 1003 ? 'loadFailed' : 'exception').toBe(expected)
    }
  })

  it('子 Frame 也会尝试调用 Bridge', async () => {
    const nativeCallback = vi.fn(
      (_module: string, _method: string, _params: Record<string, unknown>, callback: Callback) => {
        callback({ code: 1001 })
      },
    )
    setWindow(nativeCallback, false)

    await expect(showRewardAd()).resolves.toMatchObject({ code: 1001 })
    expect(nativeCallback).toHaveBeenCalledTimes(1)
  })

  it('普通浏览器即使有 iqiyi.nativeCallback 也不拉广告', async () => {
    const nativeCallback = vi.fn()
    setWindow(nativeCallback)
    const win = (globalThis as unknown as { window: Record<string, unknown> }).window
    delete win.__$$$_native_call_

    await expect(showRewardAd()).resolves.toMatchObject({ code: 'exception' })
    expect(nativeCallback).not.toHaveBeenCalled()
  })

  it('广告未回调前重复调用复用同一个 Promise，且只调用一次 Bridge', async () => {
    const callbacks: Callback[] = []
    const nativeCallback = vi.fn((_module: string, _method: string, _params: Record<string, unknown>, cb: Callback) => {
      callbacks.push(cb)
    })
    setWindow(nativeCallback)

    const first = showRewardAd()
    const second = showRewardAd()
    expect(second).toBe(first)
    expect(nativeCallback).toHaveBeenCalledTimes(1)

    callbacks[0]({ code: 1001 })
    await expect(first).resolves.toMatchObject({ code: 1001 })

    const third = showRewardAd()
    expect(third).not.toBe(first)
  })

  it('旧存档补齐标绘跳过次数，默认次数为 2', () => {
    const save = createDefaultSave()
    expect(save.meta.plotSkipCharges).toBe(2)

    const legacy = normalizeSave({
      ...save,
      meta: { ...save.meta, plotSkipCharges: undefined },
    })
    expect(legacy.meta.plotSkipCharges).toBe(2)
  })
})
