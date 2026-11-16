import {
  BGM_TRACKS,
  CHAPTER_SFX,
  COMMON_SFX,
  SFX_TRACKS,
  type AmbienceKey,
  type BgmKey,
  type SfxKey,
} from './audioAssets'
import { isIqiyiEnvironment } from './iqiyi'
import { DEFAULT_SETTINGS } from './save'
import type { Settings, StoryChapterId } from './types'

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export interface AudioDiagnostics {
  lastPlayError: string
  lastFetchError: string
  lastDecodeError: string
  lastBgmKey: string
  lastSfxKey: string
}

export interface AudioDiagnosticsSnapshot extends AudioDiagnostics {
  iqiyi: boolean
  muted: boolean
  musicVolume: number
  sfxVolume: number
  ctxState: string
  bgmKey: string
  bgmPaused: boolean | null
  bgmVolume: number | null
  bgmReadyState: number | null
  bgmNetworkState: number | null
  sfxCached: number
}

export const audioDiagnostics: AudioDiagnostics = {
  lastPlayError: '',
  lastFetchError: '',
  lastDecodeError: '',
  lastBgmKey: '',
  lastSfxKey: '',
}

export function resetAudioDiagnostics(): void {
  audioDiagnostics.lastPlayError = ''
  audioDiagnostics.lastFetchError = ''
  audioDiagnostics.lastDecodeError = ''
  audioDiagnostics.lastBgmKey = ''
  audioDiagnostics.lastSfxKey = ''
}

function formatAudioError(error: unknown): string {
  if (error instanceof Error) {
    return error.name ? `${error.name}: ${error.message}` : error.message
  }
  if (typeof error === 'string') return error
  try {
    return JSON.stringify(error)
  } catch {
    return String(error)
  }
}

function safePlay(element: HTMLAudioElement, onBlocked?: () => void, source?: string): void {
  const note = (error: unknown) => {
    if (source) audioDiagnostics.lastPlayError = `${source}: ${formatAudioError(error)}`
    onBlocked?.()
  }
  try {
    const result = element.play() as Promise<void> | undefined
    if (result && typeof result.catch === 'function') {
      result.catch(note)
    }
  } catch (error) {
    note(error)
  }
}

class AudioEngine {
  private readonly iqiyi = isIqiyiEnvironment()
  private chapter: StoryChapterId | null = null
  private settings: Settings = { ...DEFAULT_SETTINGS }
  private ctx: AudioContext | null = null
  private synthGain: GainNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private unlocked = false

  private bgm: HTMLAudioElement | null = null
  private bgmKey: BgmKey | null = null
  private bgmLevel = 1
  private pendingBgm: { key: BgmKey; fade: number; level: number } | null = null
  private bgmRetryTimer: ReturnType<typeof setTimeout> | null = null

  private ambience = new Map<AmbienceKey, HTMLAudioElement>()
  private ambienceLevel = new Map<AmbienceKey, number>()
  private pendingAmbience = new Set<AmbienceKey>()
  private fades = new WeakMap<HTMLAudioElement, number>()
  private fadeTimers = new WeakMap<HTMLAudioElement, number>()
  private sfxBuffers = new Map<SfxKey, AudioBuffer>()
  private sfxLoading = new Set<SfxKey>()

  applySettings(settings: Settings): void {
    this.settings = { ...settings }
    if (this.synthGain) {
      this.synthGain.gain.value = this.settings.muted ? 0 : this.settings.sfxVolume
    }
    if (this.bgm) {
      this.bgm.volume = this.bgmVolume(this.bgmLevel)
    }
    for (const [key, element] of this.ambience) {
      element.volume = this.ambienceVolume(key)
    }
  }

  getSettings(): Settings {
    return { ...this.settings }
  }

  getDiagnostics(): AudioDiagnosticsSnapshot {
    return {
      ...audioDiagnostics,
      iqiyi: this.iqiyi,
      muted: this.settings.muted,
      musicVolume: this.settings.musicVolume,
      sfxVolume: this.settings.sfxVolume,
      ctxState: this.ctx?.state ?? 'none',
      bgmKey: this.bgmKey ?? '',
      bgmPaused: this.bgm?.paused ?? null,
      bgmVolume: this.bgm?.volume ?? null,
      bgmReadyState: this.bgm?.readyState ?? null,
      bgmNetworkState: this.bgm?.networkState ?? null,
      sfxCached: this.sfxBuffers.size,
    }
  }

  setChapter(chapter: StoryChapterId | null): void {
    if (!this.iqiyi || this.chapter === chapter) return
    this.chapter = chapter
    if (this.unlocked) this.preloadSfx()
  }

  unlock(): void {
    if (!this.unlocked) {
      try {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (Ctor) {
          this.ctx = new Ctor()
          this.synthGain = this.ctx.createGain()
          this.synthGain.gain.value = this.settings.muted ? 0 : this.settings.sfxVolume
          this.synthGain.connect(this.ctx.destination)
          this.noiseBuffer = this.createNoiseBuffer(this.ctx)
        }
      } catch {
        this.ctx = null
      }
      this.unlocked = true
    }

    if (this.ctx?.state === 'suspended') {
      const resumed = this.ctx.resume()
      if (resumed && typeof resumed.catch === 'function') resumed.catch(() => undefined)
    }
    if (this.ctx) this.preloadSfx()

    if (this.bgm?.paused) {
      safePlay(
        this.bgm,
        () => {
          if (this.bgmKey) this.pendingBgm = { key: this.bgmKey, fade: 0, level: this.bgmLevel }
        },
        'BGM 解锁重试',
      )
    }
    if (this.pendingBgm) {
      const pending = this.pendingBgm
      this.pendingBgm = null
      this.playBgm(pending.key, { fade: pending.fade, level: pending.level })
    }
    for (const [key, element] of this.ambience) {
      if (element.paused) {
        safePlay(element, () => this.pendingAmbience.add(key), `环境音解锁:${key}`)
      }
    }
    for (const key of this.pendingAmbience) {
      this.pendingAmbience.delete(key)
      this.startAmbience(key)
    }
  }

  playBgm(key: BgmKey, options: { fade?: number; level?: number } = {}): void {
    const fade = options.fade ?? 1200
    const level = options.level ?? 1
    audioDiagnostics.lastBgmKey = key
    if (this.bgmKey !== key) this.clearBgmRetry()
    const onBlocked = () => {
      this.pendingBgm = { key, fade: 0, level }
      this.scheduleBgmRetry(key, level)
    }

    if (this.bgmKey === key && this.bgm) {
      this.bgmLevel = level
      this.bgm.volume = this.bgmVolume(level)
      if (this.bgm.paused) safePlay(this.bgm, onBlocked, 'BGM 恢复播放')
      return
    }
    if (!this.unlocked) {
      this.pendingBgm = { key, fade, level }
      return
    }

    const old = this.bgm
    if (old) {
      this.fadeElement(old, 0, fade, () => old.pause())
    }

    const element = new Audio(BGM_TRACKS[key])
    element.loop = true
    element.preload = 'auto'
    element.volume = this.iqiyi ? this.bgmVolume(level) * 0.4 : 0
    this.bgm = element
    this.bgmKey = key
    this.bgmLevel = level
    safePlay(element, onBlocked, 'BGM 首次播放')
    this.fadeElement(element, this.bgmVolume(level), fade)
  }

  private scheduleBgmRetry(key: BgmKey, level: number): void {
    if (!this.iqiyi || this.bgmRetryTimer !== null) return
    let attempt = 0
    const step = () => {
      attempt += 1
      this.playBgm(key, { fade: 0, level })
      if (attempt < 2) this.bgmRetryTimer = setTimeout(step, 700)
      else this.bgmRetryTimer = null
    }
    this.bgmRetryTimer = setTimeout(step, 300)
  }

  private clearBgmRetry(): void {
    if (this.bgmRetryTimer !== null) clearTimeout(this.bgmRetryTimer)
    this.bgmRetryTimer = null
  }

  playFolkInterlude(): void {
    if (this.settings.muted) return
    const previousKey = this.bgmKey
    const previousLevel = this.bgmLevel
    this.playBgm('kaganFolk', { level: 0.52, fade: 350 })
    this.playSfx('static', { volume: 0.12, duration: 1.8 })

    window.setTimeout(() => {
      if (previousKey) {
        this.playBgm(previousKey, { level: previousLevel, fade: 1200 })
      } else {
        this.stopBgm(1200)
      }
    }, 12000)
  }

  stopBgm(fade = 800): void {
    this.pendingBgm = null
    this.clearBgmRetry()
    if (!this.bgm) return
    const element = this.bgm
    this.bgm = null
    this.bgmKey = null
    this.fadeElement(element, 0, fade, () => element.pause())
  }

  setBgmLevel(level: number): number {
    const previous = this.bgmLevel
    this.bgmLevel = level
    if (this.bgm) this.bgm.volume = this.bgmVolume(level)
    return previous
  }

  startAmbience(key: AmbienceKey): void {
    if (this.ambience.has(key)) return
    if (!this.unlocked) {
      this.pendingAmbience.add(key)
      return
    }
    const element = new Audio(SFX_TRACKS[key])
    element.loop = true
    element.preload = 'auto'
    element.volume = 0
    this.ambience.set(key, element)
    this.ambienceLevel.set(key, 1)
    safePlay(element, () => this.pendingAmbience.add(key), `环境音播放:${key}`)
    this.fadeElement(element, this.ambienceVolume(key), 1800)
  }

  stopAmbience(key: AmbienceKey, fade = 700): void {
    const element = this.ambience.get(key)
    if (!element) return
    this.ambience.delete(key)
    this.pendingAmbience.delete(key)
    this.fadeElement(element, 0, fade, () => element.pause())
  }

  stopAllAmbience(fade = 700): void {
    for (const key of [...this.ambience.keys()]) this.stopAmbience(key, fade)
  }

  playSfx(key: SfxKey, options: { volume?: number; rate?: number; duration?: number } = {}): void {
    audioDiagnostics.lastSfxKey = key
    if (this.settings.muted || this.settings.sfxVolume <= 0) return
    if (this.ctx && this.synthGain) {
      if (this.ctx.state === 'suspended') {
        const resumed = this.ctx.resume()
        if (resumed && typeof resumed.catch === 'function') resumed.catch(() => undefined)
      }
      const buffer = this.sfxBuffers.get(key)
      if (!buffer) {
        this.loadSfx(key, options)
        if (this.iqiyi) this.playHtmlSfx(key, options)
        return
      }
      const ctx = this.ctx
      const now = ctx.currentTime
      const source = ctx.createBufferSource()
      const gain = ctx.createGain()
      source.buffer = buffer
      source.playbackRate.value = options.rate ?? 1
      gain.gain.value = clamp(options.volume ?? 1, 0, 1)
      source.connect(gain)
      gain.connect(this.synthGain)
      source.start(now)

      if (options.duration && options.duration > 0) {
        const duration = options.duration
        const fade = Math.min(0.22, duration * 0.25)
        gain.gain.setValueAtTime(gain.gain.value, now + Math.max(0, duration - fade))
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
        source.stop(now + duration + 0.02)
      } else {
        source.stop(now + buffer.duration + 0.02)
      }
      return
    }

    this.playHtmlSfx(key, options)
  }

  private playHtmlSfx(
    key: SfxKey,
    options: { volume?: number; rate?: number; duration?: number },
  ): void {
    const element = new Audio(SFX_TRACKS[key])
    element.volume = clamp(this.settings.sfxVolume * (options.volume ?? 1), 0, 1)
    element.playbackRate = options.rate ?? 1
    safePlay(element, undefined, `音效 HTMLAudio:${key}`)
    if (options.duration && options.duration > 0) {
      const totalMs = options.duration * 1000
      const fadeMs = Math.min(220, totalMs * 0.25)
      window.setTimeout(() => {
        this.fadeElement(element, 0, fadeMs, () => element.pause())
      }, Math.max(0, totalMs - fadeMs))
    }
  }

  synthClick(): void {
    if (!this.ctx || !this.synthGain || !this.noiseBuffer) return
    if (this.settings.muted || this.settings.sfxVolume <= 0) return
    const ctx = this.ctx
    const now = ctx.currentTime
    const source = ctx.createBufferSource()
    source.buffer = this.noiseBuffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1900 + Math.random() * 500
    filter.Q.value = 1.6
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(this.synthGain)
    source.start(now)
    source.stop(now + 0.045)
  }

  synthGunshot(): void {
    if (!this.ctx || !this.synthGain || !this.noiseBuffer) return
    if (this.settings.muted || this.settings.sfxVolume <= 0) return
    const ctx = this.ctx
    const now = ctx.currentTime
    const source = ctx.createBufferSource()
    source.buffer = this.noiseBuffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1800, now)
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.16)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(1.12, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(this.synthGain)
    source.start(now)
    source.stop(now + 0.28)

    const thump = ctx.createOscillator()
    const thumpGain = ctx.createGain()
    thump.type = 'sine'
    thump.frequency.setValueAtTime(92, now)
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.14)
    thumpGain.gain.setValueAtTime(0.86, now)
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)
    thump.connect(thumpGain)
    thumpGain.connect(this.synthGain)
    thump.start(now)
    thump.stop(now + 0.22)
  }

  synthError(): void {
    if (!this.ctx || !this.synthGain) return
    if (this.settings.muted || this.settings.sfxVolume <= 0) return
    const ctx = this.ctx
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(120, now)
    osc.frequency.exponentialRampToValueAtTime(74, now + 0.22)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26)
    osc.connect(gain)
    gain.connect(this.synthGain)
    osc.start(now)
    osc.stop(now + 0.28)
  }

  fireSequence(): void {
    this.playSfx('cannon', { volume: 1 })
    window.setTimeout(() => this.playSfx('blast', { volume: 0.9 }), 620)
    window.setTimeout(() => this.synthBoom(), 640)
  }

  telephoneCall(): void {
    this.playSfx('dial', { volume: 0.65, duration: 0.55 })
    window.setTimeout(
      () => this.playSfx('static', { volume: 0.17, duration: 0.6 }),
      200,
    )
    window.setTimeout(
      () => this.playSfx('hangup', { volume: 0.6, duration: 0.6 }),
      1450,
    )
  }

  handleVisibility(hidden: boolean): void {
    if (hidden) {
      this.bgm?.pause()
      for (const element of this.ambience.values()) element.pause()
      if (this.ctx?.state === 'running') {
        const suspended = this.ctx.suspend()
        if (suspended && typeof suspended.catch === 'function') suspended.catch(() => undefined)
      }
      return
    }
    this.unlock()
  }

  private synthBoom(): void {
    if (!this.ctx || !this.synthGain) return
    if (this.settings.muted || this.settings.sfxVolume <= 0) return
    const ctx = this.ctx
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(72, now)
    osc.frequency.exponentialRampToValueAtTime(28, now + 1.2)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.05)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6)
    osc.connect(gain)
    gain.connect(this.synthGain)
    osc.start(now)
    osc.stop(now + 1.7)
  }

  private preloadSfx(): void {
    if (this.iqiyi) {
      for (const key of COMMON_SFX) this.loadSfx(key)
      if (this.chapter) {
        for (const key of CHAPTER_SFX[this.chapter]) this.loadSfx(key)
      }
      return
    }

    const core: SfxKey[] = ['static', 'telegraph', 'cannon', 'gunshot', 'click', 'button', 'lamp']
    for (const key of core) this.loadSfx(key)

    const deferred = (Object.keys(SFX_TRACKS) as SfxKey[]).filter(
      (key) => !core.includes(key) && key !== 'hum',
    )
    const loadDeferred = () => {
      for (const key of deferred) this.loadSfx(key)
    }
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(loadDeferred, { timeout: 2500 })
    } else {
      window.setTimeout(loadDeferred, 1200)
    }
  }

  private loadSfx(
    key: SfxKey,
    options: { volume?: number; rate?: number; duration?: number } = {},
  ): void {
    if (!this.ctx || this.sfxBuffers.has(key) || this.sfxLoading.has(key)) return
    const ctx = this.ctx
    const shouldFallback = Object.keys(options).length > 0
    this.sfxLoading.add(key)

    let stage: 'fetch' | 'decode' = 'fetch'
    void fetch(SFX_TRACKS[key])
      .then((response) => {
        if (!response.ok) throw new Error(`音频加载失败：${response.status}`)
        return response.arrayBuffer()
      })
      .then(
        (buffer) => {
          stage = 'decode'
          return new Promise<AudioBuffer>((resolve, reject) => {
            const decode = ctx.decodeAudioData as (
              data: ArrayBuffer,
              success: (decoded: AudioBuffer) => void,
              error: (reason?: unknown) => void,
            ) => Promise<AudioBuffer> | void
            const result = decode.call(ctx, buffer, resolve, reject)
            if (result && typeof (result as Promise<AudioBuffer>).then === 'function') {
              void (result as Promise<AudioBuffer>).then(resolve, reject)
            }
          })
        },
      )
      .then((decoded) => {
        this.sfxBuffers.set(key, decoded)
      })
      .catch((error: unknown) => {
        const text = `${key}: ${formatAudioError(error)}`
        if (stage === 'fetch') audioDiagnostics.lastFetchError = text
        else audioDiagnostics.lastDecodeError = text
        if (shouldFallback) this.playHtmlSfx(key, options)
      })
      .finally(() => {
        this.sfxLoading.delete(key)
      })
  }

  private bgmVolume(level: number): number {
    if (this.settings.muted) return 0
    const base = this.iqiyi ? 0.85 : 0.35
    return clamp(this.settings.musicVolume * base * level, 0, 1)
  }

  private ambienceVolume(key: AmbienceKey): number {
    if (this.settings.muted) return 0
    const base = key === 'hum' ? 0.13 : 0.16
    return clamp(this.settings.sfxVolume * base, 0, 1)
  }

  private fadeElement(
    element: HTMLAudioElement,
    to: number,
    duration: number,
    onDone?: () => void,
  ): void {
    const previousRaf = this.fades.get(element)
    if (previousRaf !== undefined) cancelAnimationFrame(previousRaf)
    const previousTimer = this.fadeTimers.get(element)
    if (previousTimer !== undefined) clearTimeout(previousTimer)

    const from = element.volume
    const start = performance.now()
    const durationMs = Math.max(1, duration)
    let settled = false

    const finish = (value: number) => {
      if (settled) return
      settled = true
      const raf = this.fades.get(element)
      if (raf !== undefined) cancelAnimationFrame(raf)
      const timer = this.fadeTimers.get(element)
      if (timer !== undefined) clearTimeout(timer)
      this.fades.delete(element)
      this.fadeTimers.delete(element)
      element.volume = clamp(value, 0, 1)
      if (to === 0) onDone?.()
    }

    const step = () => {
      if (settled) return
      const t = Math.min(1, (performance.now() - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      element.volume = clamp(from + (to - from) * eased, 0, 1)
      if (t < 1) {
        this.fades.set(element, requestAnimationFrame(step))
      } else {
        finish(to)
      }
    }
    this.fades.set(element, requestAnimationFrame(step))
    this.fadeTimers.set(element, window.setTimeout(() => finish(to), durationMs + 300))
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.12)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length)
    }
    return buffer
  }
}

export const audio = new AudioEngine()

export function getAudioDiagnostics(): AudioDiagnosticsSnapshot {
  return audio.getDiagnostics()
}
