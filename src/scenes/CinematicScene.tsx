import { useEffect, useRef, useState } from 'react'
import { audio } from '../game/audio'
import bgIronNest from '../../assets/images/bg-iron-nest.webp'

function IronNestSilhouette() {
  return (
    <svg
      className="iron-nest-svg"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2b2a27" />
          <stop offset="46%" stopColor="#5e4d36" />
          <stop offset="70%" stopColor="#a2764b" />
          <stop offset="100%" stopColor="#2a2118" />
        </linearGradient>
        <radialGradient id="sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f3c57d" stopOpacity="0.72" />
          <stop offset="46%" stopColor="#d69b58" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#d69b58" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#211f1b" />
          <stop offset="45%" stopColor="#171512" />
          <stop offset="100%" stopColor="#080706" />
        </linearGradient>
        <linearGradient id="rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b98449" stopOpacity="0.5" />
          <stop offset="38%" stopColor="#e0aa66" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#6f4a2a" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2b241b" />
          <stop offset="100%" stopColor="#0a0908" />
        </linearGradient>
        <filter id="soft">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      <rect width="1200" height="800" fill="url(#sky)" />
      <ellipse cx="690" cy="438" rx="260" ry="210" fill="url(#sun)" />
      <ellipse cx="690" cy="438" rx="90" ry="62" fill="#ddb47a" opacity="0.28" filter="url(#soft)" />

      <g opacity="0.55" fill="#15130f">
        <path d="M0 560h84v-20h36v20h62v-34h28v34h44v-16h38v16h66v-26h52v26h96v-18h36v18h80v-30h42v30h62v-14h48v14h74v-24h36v24h84v-12h60v12h140v120H0z" />
      </g>
      <g opacity="0.42" fill="#211b14">
        <rect x="95" y="548" width="10" height="16" />
        <rect x="286" y="524" width="6" height="26" />
        <rect x="430" y="542" width="8" height="18" />
        <rect x="960" y="534" width="7" height="22" />
        <rect x="1050" y="550" width="6" height="14" />
      </g>

      <path d="M0 610c150-24 280-18 404-4 120 14 238 20 356 0 134-22 274-20 440 6v188H0z" fill="url(#ground)" />
      <path d="M0 628c170-26 332-16 470-2 160 16 296 18 428-2 100-14 200-14 302 2" fill="none" stroke="#4d3a26" strokeOpacity="0.26" strokeWidth="2" />

      <g transform="translate(586 210)">
        <g fill="url(#steel)" stroke="#090807" strokeWidth="3">
          <path d="M-196 206 L-148 206 L-168 392 L-220 392 Z" fill="#0c0a08" opacity="0.86" />
          <path d="M132 206 L180 206 L214 392 L166 392 Z" fill="#0c0a08" opacity="0.86" />
          <path d="M-232 374 L-154 386 L-150 420 L-236 414 Z" fill="#0c0a08" opacity="0.86" />
          <path d="M158 386 L236 374 L240 414 L154 420 Z" fill="#0c0a08" opacity="0.86" />
          <path d="M-218 178 L-160 126 L126 126 L196 188 L150 228 L-166 228 Z" />
          <path d="M-116 218 L-58 218 L-34 446 L-104 446 Z" />
          <path d="M74 218 L132 218 L158 446 L88 446 Z" />
          <path d="M-148 412 L-22 398 L-18 446 L-154 458 Z" />
          <path d="M66 398 L192 412 L196 458 L62 446 Z" />
          <path d="M-92 118 L-44 84 L74 84 L122 118 L100 150 L-70 150 Z" />
          <path d="M-14 80 L-2 24 L36 24 L48 80 Z" />
          <path d="M30 30 L310 6 L366 26 L338 58 L42 78 Z" />
          <path d="M344 8 L402 18 L404 50 L344 48 Z" />
        </g>
        <g fill="none" stroke="#9a713f" strokeOpacity="0.55" strokeWidth="1.5">
          <path d="M-214 180 L-156 130 L122 130 L190 190" />
          <path d="M-110 222 L-34 442" />
          <path d="M80 222 L154 442" />
          <path d="M-140 416 L-20 404" />
          <path d="M70 404 L188 416" />
          <path d="M-84 120 L-40 88 L70 88 L114 120" />
          <path d="M32 34 L304 12 L356 30" />
        </g>
        <g fill="#0a0908" opacity="0.92">
          <circle cx="-96" cy="166" r="7" />
          <circle cx="-52" cy="166" r="7" />
          <circle cx="-8" cy="166" r="7" />
          <circle cx="36" cy="166" r="7" />
          <circle cx="80" cy="166" r="7" />
        </g>
        <g fill="#c09054" opacity="0.5">
          <rect x="10" y="102" width="38" height="10" />
          <rect x="58" y="102" width="20" height="10" />
          <rect x="118" y="182" width="36" height="8" />
        </g>
        <path d="M-228 226 L-190 242 L-168 232" fill="none" stroke="#5f4428" strokeWidth="2" opacity="0.5" />
      </g>

      <g fill="#171410" opacity="0.7">
        <path d="M80 640l56-24 40 18 24-24 36 26-18 30-92 6z" />
        <path d="M1020 636l44-18 30 12 22-18 46 22-10 28-88 8z" />
      </g>

      <rect width="1200" height="800" fill="url(#rim)" opacity="0.16" />
    </svg>
  )
}

export function CinematicScene({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)
  const doneRef = useRef(false)

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    setLeaving(true)
    audio.playSfx('door', { volume: 0.18 })
    window.setTimeout(onDone, 900)
  }

  useEffect(() => {
    const timer = window.setTimeout(finish, 16000)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter' || event.key === 'Escape') {
        event.preventDefault()
        finish()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section
      className={`cinematic-scene scene-root ${leaving ? 'is-leaving' : ''}`}
      onClick={finish}
      role="button"
      tabIndex={0}
      aria-label="点击跳过开场"
    >
      <div className="cinematic-frame">
        <IronNestSilhouette />
        <img className="cinematic-art" src={bgIronNest} alt="" draggable={false} />
      </div>
      <div className="cinematic-fog cinematic-fog-a" aria-hidden="true" />
      <div className="cinematic-fog cinematic-fog-b" aria-hidden="true" />
      <div className="cinematic-bars" aria-hidden="true" />
      <div className="cinematic-copy">
        <p>曾经的旧王国，分裂成了两个国家。</p>
        <p>北边的阿尔登，和南边的利伯塔。</p>
        <p>经历了血腥拉锯后，他们终于停战了。</p>
        <p>边境开放通商，居民自由往来，就这样和平了许多年。</p>
        <p>和平的时间太长了，长到人们忘记了战争的模样……</p>
      </div>
      <div className="cinematic-skip">点击跳过</div>
    </section>
  )
}
