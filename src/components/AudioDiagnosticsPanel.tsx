import { useCallback, useEffect, useState } from 'react'
import {
  audio,
  getAudioDiagnostics,
  resetAudioDiagnostics,
  type AudioDiagnosticsSnapshot,
} from '../game/audio'
import { getAdDiagnostics } from '../game/iqiyiAd'
import { getIqiyiDiagnostics } from '../game/iqiyi'
import { Modal } from './Modal'

interface AudioDiagnosticsPanelProps {
  open: boolean
  onClose: () => void
}

function formatValue(value: unknown): string {
  if (value === null) return 'null'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return String(value)
}

export function AudioDiagnosticsPanel({ open, onClose }: AudioDiagnosticsPanelProps) {
  const [snapshot, setSnapshot] = useState<AudioDiagnosticsSnapshot>(() => getAudioDiagnostics())
  const [copied, setCopied] = useState(false)

  const refresh = useCallback(() => setSnapshot(getAudioDiagnostics()), [])

  useEffect(() => {
    if (!open) return
    refresh()
    const timer = window.setInterval(refresh, 500)
    return () => window.clearInterval(timer)
  }, [open, refresh])

  const iqiyiDiag = getIqiyiDiagnostics()
  const adRuntime = getAdDiagnostics()
  const canCallAd = iqiyiDiag.isIqiyi

  const testSfx = () => {
    resetAudioDiagnostics()
    audio.unlock()
    audio.playSfx('telegraph', { volume: 0.8, duration: 1 })
    refresh()
    window.setTimeout(refresh, 400)
  }

  const testBgm = () => {
    resetAudioDiagnostics()
    audio.unlock()
    audio.playBgm('city', { level: 0.74, fade: 0 })
    refresh()
    window.setTimeout(refresh, 400)
    window.setTimeout(refresh, 2000)
  }

  const copyDiagnostics = async () => {
    const text = JSON.stringify(
      { ...snapshot, ad: { ...iqiyiDiag, canCallAd }, adRuntime },
      null,
      2,
    )
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  const rows: Array<[string, unknown]> = [
    ['爱奇艺环境', snapshot.iqiyi],
    ['主 Frame', iqiyiDiag.mainFrame],
    ['JSSDK', iqiyiDiag.hasJSSDK],
    ['Native Callback', iqiyiDiag.hasNativeCallback],
    ['Native Bridge', iqiyiDiag.hasNativeBridge],
    ['可调用广告', canCallAd],
    ['强制子 Frame 调用', adRuntime.forcedChildFrame],
    ['上次广告码', adRuntime.lastResultCode || '无'],
    ['上次广告信息', adRuntime.lastResultMessage || '无'],
    ['静音', snapshot.muted],
    ['音乐音量', snapshot.musicVolume],
    ['音效音量', snapshot.sfxVolume],
    ['AudioContext', snapshot.ctxState],
    ['BGM', snapshot.bgmKey || '无'],
    ['BGM paused', snapshot.bgmPaused],
    ['BGM volume', snapshot.bgmVolume],
    ['BGM readyState', snapshot.bgmReadyState],
    ['BGM networkState', snapshot.bgmNetworkState],
    ['最近请求 BGM', snapshot.lastBgmKey || '无'],
    ['最近请求 SFX', snapshot.lastSfxKey || '无'],
    ['SFX 缓存数', snapshot.sfxCached],
    ['播放错误', snapshot.lastPlayError || '无'],
    ['加载错误', snapshot.lastFetchError || '无'],
    ['解码错误', snapshot.lastDecodeError || '无'],
  ]

  return (
    <Modal
      open={open}
      title="音频自检"
      subtitle="仅爱奇艺环境可用"
      onClose={onClose}
      footer={
        <div className="debug-button-row">
          <button type="button" className="btn btn-small" onClick={testSfx}>
            测试音效
          </button>
          <button type="button" className="btn btn-small" onClick={testBgm}>
            测试 BGM
          </button>
          <button type="button" className="btn btn-small" onClick={() => void copyDiagnostics()}>
            {copied ? '已复制' : '复制诊断'}
          </button>
        </div>
      }
    >
      <p className="modal-copy muted">
        点“测试音效”听电报声，点“测试 BGM”播放标题曲。状态每 0.5 秒刷新；如果复制失败，可以直接截图。
      </p>
      <div className="debug-panel-section">
        <div className="debug-panel-label">当前状态</div>
        <pre className="debug-value audio-diagnostics-text">
          {rows.map(([label, value]) => `${label}: ${formatValue(value)}`).join('\n')}
        </pre>
      </div>
    </Modal>
  )
}
