import sdk, { configure } from '@66rpg/lumimaker-sdk'
import { isIqiyiEnvironment } from './iqiyi'

// 必须在第一次调用 SDK 之前设置命名空间。
// 在幻光内它是云存档；在其他域名由 SDK 自动切到本地模式。
configure({ namespace: 'beneath-the-turret' })

export { sdk }

export interface PlatformState {
  ready: boolean
  loggedIn: boolean
  error: string | null
}

let initPromise: Promise<PlatformState> | null = null

async function doInit(): Promise<PlatformState> {
  // 爱奇艺轻互动应用由宿主保证运行环境，不需要幻光登录；存档改走 Storage JSBridge。
  if (isIqiyiEnvironment()) {
    return { ready: true, loggedIn: true, error: null }
  }

  try {
    const result = await sdk.ready()
    if (!result.ready) {
      return {
        ready: false,
        loggedIn: false,
        error: result.error || '无法连接运行环境',
      }
    }

    let loggedIn = sdk.isLoggedIn()
    if (!loggedIn) {
      try {
        await sdk.requireLogin()
        loggedIn = sdk.isLoggedIn()
      } catch {
        loggedIn = false
      }
    }

    return {
      ready: true,
      loggedIn,
      error: loggedIn ? null : '未登录，存档不可用',
    }
  } catch (error) {
    return {
      ready: false,
      loggedIn: false,
      error: error instanceof Error ? error.message : '运行环境初始化失败',
    }
  }
}

export function initPlatform(): Promise<PlatformState> {
  if (!initPromise) initPromise = doInit()
  return initPromise
}

export function resetPlatformInit(): void {
  initPromise = null
}
