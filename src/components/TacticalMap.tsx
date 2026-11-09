import { useId, useMemo } from 'react'
import type { Mission, ObservationSpec } from '../content/missions'
import {
  BARN_BLOCK,
  FRIENDLY_ZONE,
  MAP_LABELS,
  MAP_POSTS,
  QUARRY_BLOCK,
  RIVER_PATH,
  RIVER_PATH_INNER,
  ROADS,
  TOWN_BLOCKS,
} from '../content/map'
import {
  CELL_SIZE,
  GRID_COLS,
  GRID_ROWS,
  MAP_HEIGHT,
  MAP_WIDTH,
  cellCenter,
  cellFromPoint,
  formatBearing,
  kmToPx,
  rayToMapEdge,
} from '../game/geometry'
import {
  correctIntersectionIndex,
  missionIntersections,
  postPoint,
} from '../game/missionGeometry'
import { audio } from '../game/audio'

interface TacticalMapProps {
  mission: Mission
  plotted: Set<string>
  selectedObservation: string | null
  selectedIntersection: number | null
  selectedCell: string | null
  hoverCode: string | null
  hint: boolean
  impactCell?: string | null
  onSelectPost: (post: ObservationSpec['post']) => void
  onSelectIntersection: (index: number) => void
  onHoverCell: (code: string | null) => void
}

const polar = (origin: { x: number; y: number }, degrees: number, radius: number) => {
  const rad = (degrees * Math.PI) / 180
  return {
    x: origin.x + Math.sin(rad) * radius,
    y: origin.y - Math.cos(rad) * radius,
  }
}

export function TacticalMap({
  mission,
  plotted,
  selectedObservation,
  selectedIntersection,
  selectedCell,
  hoverCode,
  hint,
  impactCell,
  onSelectPost,
  onSelectIntersection,
  onHoverCell,
}: TacticalMapProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const clipId = `map-clip-${uid}`
  const patternId = `map-paper-${uid}`
  const intersections = useMemo(() => missionIntersections(mission), [mission])
  const correctIndex = useMemo(
    () => correctIntersectionIndex(mission, intersections),
    [mission, intersections],
  )
  const plottedCount = mission.observations.filter((item) => plotted.has(item.id)).length
  const showIntersections = plottedCount === 2
  const selectedObs = mission.observations.find((item) => item.id === selectedObservation)
  const selectedPostId = selectedObs?.post ?? null
  const impactPoint = impactCell ? cellCenter(impactCell) : null
  const highlightedCell = selectedCell ? cellCenter(selectedCell) : null

  return (
    <div className="tactical-map">
      <svg
        className="tactical-map-svg"
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        role="application"
        aria-label={`战术地图：${mission.targetName}`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect width={MAP_WIDTH} height={MAP_HEIGHT} />
          </clipPath>
          <pattern id={patternId} width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.6" fill="#5e4e38" opacity="0.22" />
          </pattern>
        </defs>

        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#d9cdb4" />
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill={`url(#${patternId})`} />
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="none" stroke="#6c583c" strokeOpacity="0.35" strokeWidth="2" />

        <g className="map-terrain" clipPath={`url(#${clipId})`}>
          <path d={RIVER_PATH} fill="none" stroke="#6d8791" strokeOpacity="0.34" strokeWidth="30" strokeLinecap="round" />
          <path d={RIVER_PATH_INNER} fill="none" stroke="#8da4aa" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
          <path d={RIVER_PATH} fill="none" stroke="#1f2a2d" strokeOpacity="0.12" strokeWidth="1" strokeLinecap="round" />

          {ROADS.map((road) => (
            <g key={road.id}>
              <path d={road.d} fill="none" stroke="#7b6445" strokeOpacity="0.34" strokeWidth="5" strokeLinecap="round" />
              <path d={road.d} fill="none" stroke="#efe3c9" strokeOpacity="0.26" strokeWidth="1.2" strokeDasharray="5 7" strokeLinecap="round" />
            </g>
          ))}

          <circle
            cx={FRIENDLY_ZONE.x}
            cy={FRIENDLY_ZONE.y}
            r={FRIENDLY_ZONE.r}
            fill="rgba(93, 116, 134, 0.1)"
            stroke="#5d7486"
            strokeOpacity="0.75"
            strokeWidth="1.4"
            strokeDasharray="6 5"
          />
          <text
            x={FRIENDLY_ZONE.x}
            y={FRIENDLY_ZONE.y - FRIENDLY_ZONE.r - 10}
            textAnchor="middle"
            className="map-label friendly"
          >
            {FRIENDLY_ZONE.label}
          </text>

          {TOWN_BLOCKS.map((block, index) => (
            <rect
              key={`town-${index}`}
              x={block.x}
              y={block.y}
              width={block.w}
              height={block.h}
              rx={block.r ?? 2}
              fill={block.filled ? 'rgba(73, 59, 39, 0.25)' : 'rgba(73, 59, 39, 0.12)'}
              stroke="#5d4a31"
              strokeOpacity={block.filled ? 0.55 : 0.34}
              strokeWidth="1"
            />
          ))}

          <g>
            <rect
              x={BARN_BLOCK.x}
              y={BARN_BLOCK.y}
              width={BARN_BLOCK.w}
              height={BARN_BLOCK.h}
              rx={BARN_BLOCK.r}
              fill="rgba(73, 59, 39, 0.2)"
              stroke="#5d4a31"
              strokeOpacity="0.42"
            />
            <path
              d={`M${BARN_BLOCK.x + 5} ${BARN_BLOCK.y + 8}h${BARN_BLOCK.w - 10}M${BARN_BLOCK.x + 5} ${BARN_BLOCK.y + 18}h${BARN_BLOCK.w - 10}`}
              stroke="#5d4a31"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
          </g>
          <g>
            <rect
              x={QUARRY_BLOCK.x}
              y={QUARRY_BLOCK.y}
              width={QUARRY_BLOCK.w}
              height={QUARRY_BLOCK.h}
              rx={QUARRY_BLOCK.r}
              fill="rgba(73, 59, 39, 0.08)"
              stroke="#5d4a31"
              strokeOpacity="0.36"
              strokeDasharray="4 3"
            />
            <path
              d={`M${QUARRY_BLOCK.x + 8} ${QUARRY_BLOCK.y + QUARRY_BLOCK.h - 8}l12-18 10 12 9-16 14 22`}
              fill="none"
              stroke="#5d4a31"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
          </g>

          {[0, 120, 240, 360, 480, 600].map((y) => (
            <line key={`contour-${y}`} x1="0" y1={y + 34} x2={MAP_WIDTH} y2={y + 34} stroke="#6b5a3f" strokeOpacity="0.06" strokeWidth="1" />
          ))}
        </g>

        <g className="map-grid">
          {Array.from({ length: GRID_COLS + 1 }, (_, index) => (
            <line
              key={`v-${index}`}
              x1={index * CELL_SIZE}
              y1={0}
              x2={index * CELL_SIZE}
              y2={MAP_HEIGHT}
              stroke="#5c4a33"
              strokeOpacity={index === 0 || index === GRID_COLS ? 0.45 : 0.22}
              strokeWidth={index === 0 || index === GRID_COLS ? 1.4 : 1}
            />
          ))}
          {Array.from({ length: GRID_ROWS + 1 }, (_, index) => (
            <line
              key={`h-${index}`}
              x1={0}
              y1={index * CELL_SIZE}
              x2={MAP_WIDTH}
              y2={index * CELL_SIZE}
              stroke="#5c4a33"
              strokeOpacity={index === 0 || index === GRID_ROWS ? 0.45 : 0.22}
              strokeWidth={index === 0 || index === GRID_ROWS ? 1.4 : 1}
            />
          ))}
          {Array.from({ length: GRID_COLS }, (_, col) => (
            <g key={`letter-${col}`}>
              <text x={col * CELL_SIZE + CELL_SIZE / 2} y={16} textAnchor="middle" className="map-coord">
                {String.fromCharCode(65 + col)}
              </text>
              <text x={col * CELL_SIZE + CELL_SIZE / 2} y={MAP_HEIGHT - 6} textAnchor="middle" className="map-coord">
                {String.fromCharCode(65 + col)}
              </text>
            </g>
          ))}
          {Array.from({ length: GRID_ROWS }, (_, row) => (
            <g key={`number-${row}`}>
              <text x={12} y={row * CELL_SIZE + CELL_SIZE / 2 + 4} textAnchor="middle" className="map-coord">
                {row + 1}
              </text>
              <text x={MAP_WIDTH - 12} y={row * CELL_SIZE + CELL_SIZE / 2 + 4} textAnchor="middle" className="map-coord">
                {row + 1}
              </text>
            </g>
          ))}
        </g>

        <g className="map-hit-cells">
          {Array.from({ length: GRID_ROWS }, (_, row) =>
            Array.from({ length: GRID_COLS }, (_, col) => {
              const code = `${String.fromCharCode(65 + col)}${row + 1}`
              return (
                <rect
                  key={code}
                  x={col * CELL_SIZE}
                  y={row * CELL_SIZE}
                  width={CELL_SIZE}
                  height={CELL_SIZE}
                  fill="transparent"
                  className={`map-cell ${hoverCode === code ? 'is-hovered' : ''}`}
                  onPointerEnter={() => onHoverCell(code)}
                  onPointerLeave={() => onHoverCell(null)}
                  onClick={() => onHoverCell(code)}
                  aria-label={`方格 ${code}`}
                />
              )
            }),
          )}
        </g>

        {highlightedCell ? (
          <rect
            x={highlightedCell.x - CELL_SIZE / 2}
            y={highlightedCell.y - CELL_SIZE / 2}
            width={CELL_SIZE}
            height={CELL_SIZE}
            fill="rgba(203, 157, 87, 0.2)"
            stroke="#c79a5a"
            strokeOpacity="0.9"
            strokeWidth="2"
            className="map-selected-cell"
            pointerEvents="none"
          />
        ) : null}

        <g className="map-zones" pointerEvents="none">
          <circle
            cx={mission.redZone.x}
            cy={mission.redZone.y}
            r={mission.redZone.r}
            fill="rgba(156, 59, 46, 0.08)"
            stroke="#9c3b2e"
            strokeOpacity="0.82"
            strokeWidth="1.6"
            strokeDasharray="7 5"
            className={hint ? 'map-zone is-hint' : 'map-zone'}
          />
          <text
            x={mission.redZone.x}
            y={mission.redZone.y - mission.redZone.r - 8}
            textAnchor="middle"
            className="map-label hostile"
          >
            {mission.redZone.label}
          </text>
        </g>

        <g className="map-plots" clipPath={`url(#${clipId})`} pointerEvents="none">
          {mission.observations.map((obs) => {
            if (!plotted.has(obs.id)) return null
            const origin = postPoint(obs.post)
            const isBearing = obs.kind === 'bearing'
            if (isBearing) {
              const end = rayToMapEdge(origin, obs.value)
              const labelPoint = polar(origin, obs.value, 74)
              return (
                <g key={obs.id} className="plot-bearing">
                  <line
                    x1={origin.x}
                    y1={origin.y}
                    x2={end.x}
                    y2={end.y}
                    stroke="#8f3c2d"
                    strokeOpacity="0.86"
                    strokeWidth="1.7"
                    strokeDasharray="8 5"
                  />
                  <circle cx={end.x} cy={end.y} r="3" fill="#8f3c2d" opacity="0.7" />
                  <text x={labelPoint.x} y={labelPoint.y} textAnchor="middle" className="plot-label">
                    {formatBearing(obs.value)}°
                  </text>
                </g>
              )
            }
            const radius = kmToPx(obs.value)
            const labelPoint = polar(origin, 318, radius)
            return (
              <g key={obs.id} className="plot-circle">
                <circle
                  cx={origin.x}
                  cy={origin.y}
                  r={radius}
                  fill="none"
                  stroke="#4f6c7a"
                  strokeOpacity="0.86"
                  strokeWidth="1.7"
                  strokeDasharray="7 5"
                />
                <text x={labelPoint.x} y={labelPoint.y} textAnchor="middle" className="plot-label circle">
                  {obs.value.toFixed(1)} km
                </text>
              </g>
            )
          })}
        </g>

        <g className="map-posts">
          {MAP_POSTS.map((post) => {
            const active = selectedPostId === post.id
            const hasPlot = mission.observations.some(
              (obs) => obs.post === post.id && plotted.has(obs.id),
            )
            return (
              <g
                key={post.id}
                className={`map-post ${active ? 'is-active' : ''} ${hasPlot ? 'is-plotted' : ''} ${post.disabled ? 'is-disabled' : ''}`}
                transform={`translate(${post.x} ${post.y})`}
                onClick={() => {
                  if (post.disabled) return
                  audio.playSfx('button', { volume: 0.28 })
                  onSelectPost(post.id)
                }}
                role="button"
                tabIndex={post.disabled ? -1 : 0}
                aria-label={post.disabled ? `${post.label} 未接入` : `选择 ${post.label}`}
              >
                <title>{post.disabled ? `${post.label} · 未接入` : post.label}</title>
                <circle r="22" className="post-hit" />
                <circle r="13" className="post-ring" />
                <path d="M0 -10 L9 8 L-9 8 Z" className="post-triangle" />
                <circle cx="0" cy="-14" r="2" className="post-antenna" />
                <text x="0" y={post.y > 360 ? -28 : 30} textAnchor="middle" className="post-label">
                  {post.id}
                </text>
              </g>
            )
          })}
        </g>

        {showIntersections
          ? intersections.map((point, index) => {
              const selected = selectedIntersection === index
              const hinted = hint && index === correctIndex
              return (
                <g
                  key={`intersection-${index}`}
                  className={`map-marker ${selected ? 'is-selected' : ''} ${hinted ? 'is-hint' : ''}`}
                  transform={`translate(${point.x} ${point.y})`}
                  onClick={(event) => {
                    event.stopPropagation()
                    audio.playSfx('button', { volume: 0.3 })
                    onSelectIntersection(index)
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`交点 ${index + 1}`}
                >
                  <title>点击选中这个交点</title>
                  <circle r="22" className="marker-hit" />
                  <circle r="12" className="marker-ring" />
                  <path d="M-17 0H17M0 -17V17" className="marker-cross" />
                  <circle r="3" className="marker-dot" />
                  {selected ? <rect x="-9" y="-9" width="18" height="18" className="marker-square" /> : null}
                </g>
              )
            })
          : null}

        {impactPoint ? (
          <g className="impact-marker" transform={`translate(${impactPoint.x} ${impactPoint.y})`}>
            <circle r="24" className="impact-glow" />
            <path d="M0 -30L6 -8 28 -4 8 4 14 30 0 12 -14 30 -8 4 -28 -4 -6 -8Z" className="impact-burst" />
            <circle r="3" className="impact-dot" />
          </g>
        ) : null}

        <g className="map-annotations" pointerEvents="none">
          {MAP_LABELS.map((label) => (
            <text
              key={`${label.text}-${label.x}-${label.y}`}
              x={label.x}
              y={label.y}
              textAnchor={label.anchor ?? 'middle'}
              className={`map-label ${label.kind}`}
            >
              {label.text}
            </text>
          ))}
          <g transform="translate(62 78)" className="map-compass">
            <circle r="25" />
            <path d="M0 -19L7 6 0 1 -7 6Z" />
            <text x="0" y="-31" textAnchor="middle">北</text>
          </g>
          <g transform="translate(34 692)" className="map-scale">
            <line x1="0" y1="0" x2="120" y2="0" />
            <line x1="0" y1="-5" x2="0" y2="5" />
            <line x1="120" y1="-5" x2="120" y2="5" />
            <text x="60" y="-9" textAnchor="middle">1 km</text>
          </g>
          <text x={MAP_WIDTH - 18} y={MAP_HEIGHT - 12} textAnchor="end" className="map-signature">
            铁巢火控 · 战术图 03
          </text>
        </g>
      </svg>
      <div className="map-hover-readout">
        <span>{hoverCode ? `方格 ${hoverCode}` : '移动指针读取方格'}</span>
        <span className="map-hover-scale">比例 1 : 25 000</span>
      </div>
    </div>
  )
}
