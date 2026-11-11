import { BGM_TRACKS, SFX_TRACKS, type AmbienceKey, type BgmKey, type SfxKey } from './audioAssets'
import { DEFAULT_SETTINGS } from './save'
import type { Settings } from './types'

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

class AudioEngine {
  private settings: Settings = { ...DEFAULT_SETTINGS }
  private ctx: AudioContext | null = null
  private synthGain: GainNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private unlocked = false

  private bgm: HTMLAudioElement | null = null
  private bgmKey: BgmKey | null = null
  private bgmLevel = 1
  private pendingBgm: { key: BgmKey; fade: number; level: number } | null = null

  private ambience = new Map<AmbienceKey, HTMLAudioElement>()
  private ambienceLevel = new Map<AmbienceKey, number>()
  private pendingAmbience = new Set<AmbienceKey>()
  private fades = new WeakMap<HTMLAudioElement, number>()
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

    if (this.ctx?.state === 'suspended') void this.ctx.resume()
    if (this.ctx) this.preloadSfx()

    if (this.pendingBgm) {
      const pending = this.pendingBgm
      this.pendingBgm = null
      this.playBgm(pending.key, { fade: pending.fade, level: pending.level })
    }
    for (const key of this.pendingAmbience) {
      this.pendingAmbience.delete(key)
      this.startAmbience(key)
    }
  }

  playBgm(key: BgmKey, options: { fade?: number; level?: number } = {}): void {
    const fade = options.fade ?? 1200
    const level = options.level ?? 1
    if (this.bgmKey === key && this.bgm) {
      this.bgmLevel = level
      this.bgm.volume = this.bgmVolume(level)
      if (this.bgm.paused) void this.bgm.play().catch(() => undefined)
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
    element.volume = 0
    element.play().catch(() => undefined)
    this.bgm = element
    this.bgmKey = key
    this.bgmLevel = level
    this.fadeElement(element, this.bgmVolume(level), fade)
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
    element.play().catch(() => undefined)
    this.ambience.set(key, element)
    this.ambienceLevel.set(key, 1)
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
    if (this.settings.muted || this.settings.sfxVolume <= 0) return
    if (this.ctx && this.synthGain) {
      const buffer = this.sfxBuffers.get(key)
      if (!buffer) {
        this.loadSfx(key)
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

    // 极端兼容路径：浏览器不支持 Web Audio 时才退回 HTMLAudio。
    const element = new Audio(SFX_TRACKS[key])
    element.volume = clamp(this.settings.sfxVolume * (options.volume ?? 1), 0, 1)
    element.playbackRate = options.rate ?? 1
    void element.play().catch(() => undefined)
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
      if (this.ctx?.state === 'running') void this.ctx.suspend()
      return
    }
    if (this.ctx?.state === 'suspended') void this.ctx.resume()
    if (this.bgm) void this.bgm.play().catch(() => undefined)
    for (const element of this.ambience.values()) void element.play().catch(() => undefined)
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

  private loadSfx(key: SfxKey): void {
    if (!this.ctx || this.sfxBuffers.has(key) || this.sfxLoading.has(key)) return
    const ctx = this.ctx
    this.sfxLoading.add(key)
    void fetch(SFX_TRACKS[key])
      .then((response) => response.arrayBuffer())
      .then((buffer) => ctx.decodeAudioData(buffer))
      .then((decoded) => {
        this.sfxBuffers.set(key, decoded)
      })
      .catch(() => undefined)
      .finally(() => {
        this.sfxLoading.delete(key)
      })
  }

  private bgmVolume(level: number): number {
    if (this.settings.muted) return 0
    return clamp(this.settings.musicVolume * 0.35 * level, 0, 1)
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
    const previous = this.fades.get(element)
    if (previous) cancelAnimationFrame(previous)
    const from = element.volume
    const start = performance.now()
    const durationMs = Math.max(1, duration)
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      element.volume = clamp(from + (to - from) * eased, 0, 1)
      if (t < 1) {
        this.fades.set(element, requestAnimationFrame(step))
      } else {
        this.fades.delete(element)
        if (to === 0) onDone?.()
      }
    }
    this.fades.set(element, requestAnimationFrame(step))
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
