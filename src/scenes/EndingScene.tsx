import { useEffect } from 'react'
import { audio } from '../game/audio'

export function EndingScene({ onReturn }: { onReturn: () => void }) {
  useEffect(() => {
    audio.stopAmbience('wind')
    audio.startAmbience('hum')
    audio.playBgm('sad', { level: 0.72 })
    const timer = window.setTimeout(onReturn, 7000)
    return () => window.clearTimeout(timer)
  }, [onReturn])

  return (
    <section className="ending-card scene-root">
      <div className="ending-kicker">PROLOGUE / BENEATH THE TURRET</div>
      <div className="ending-title">序章 · 校射</div>
      <div className="ending-rule" />
      <div className="ending-sub">王历四十七年 · 九月 · 石桥镇</div>
      <div className="ending-sub">完</div>
      <button type="button" className="btn btn-ghost" onClick={onReturn}>
        返回标题
      </button>
    </section>
  )
}
