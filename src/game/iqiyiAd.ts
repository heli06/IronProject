import { isIqiyiEnvironment, isMainFrame } from './iqiyi'

export type AdCode = 1001 | 1002 | 1003 | 'exception'

export interface AdResult {
  code: AdCode
  message?: string
}

export const AD_CALLBACK_TIMEOUT_MS = 120000

export interface AdDiagnostics {
  mainFrame: boolean
  forcedChildFrame: boolean
  lastResultCode: string
  lastResultMessage: string
}

export const adDiagnostics: AdDiagnostics = {
  mainFrame: true,
  forcedChildFrame: false,
  lastResultCode: '',
  lastResultMessage: '',
}

export function getAdDiagnostics(): AdDiagnostics {
  return { ...adDiagnostics }
}

let pending: Promise<AdResult> | null = null

function normalize(data: unknown): AdResult {
  const value = (data ?? {}) as { code?: unknown; message?: unknown }
  const message = typeof value.message === 'string' ? value.message : ''
  switch (value.code) {
    case 1001:
    case '1001':
      return { code: 1001, message }
    case 1002:
    case '1002':
      return { code: 1002, message }
    case 1003:
    case '1003':
      return { code: 1003, message }
    case 'exception':
      return { code: 'exception', message }
    default:
      return { code: 'exception', message }
  }
}

function recordResult(result: AdResult): void {
  adDiagnostics.lastResultCode = String(result.code)
  adDiagnostics.lastResultMessage = result.message || ''
}

export function showRewardAd(): Promise<AdResult> {
  if (pending) return pending

  if (!isIqiyiEnvironment()) {
    const result: AdResult = { code: 'exception', message: '当前环境不支持激励广告' }
    recordResult(result)
    return Promise.resolve(result)
  }

  const mainFrame = isMainFrame()
  adDiagnostics.mainFrame = mainFrame
  adDiagnostics.forcedChildFrame = !mainFrame

  let resolveTask!: (result: AdResult) => void
  const task = new Promise<AdResult>((resolve) => {
    resolveTask = resolve
  })
  pending = task

  let settled = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const finish = (result: AdResult) => {
    if (settled) return
    settled = true
    if (timer !== undefined) clearTimeout(timer)
    pending = null
    recordResult(result)
    resolveTask(result)
  }

  timer = setTimeout(
    () => finish({ code: 'exception', message: '广告回调超时' }),
    AD_CALLBACK_TIMEOUT_MS,
  )

  try {
    window.iqiyi!.nativeCallback!('Ad', 'showRewardAdByH5Game', {}, (data) => {
      finish(normalize(data))
    })
  } catch (error) {
    finish({
      code: 'exception',
      message: error instanceof Error ? error.message : '',
    })
  }

  return task
}
