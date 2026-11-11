import { useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Mission } from '../content/missions'
import {
  DEFAULT_MAP_DATA,
  MAP_POSTS,
  type TacticalMapData,
} from '../content/map'
import {
  CELL_SIZE,
  GRID_COLS,
  GRID_ROWS,
  MAP_HEIGHT,
  MAP_WIDTH,
  bearingFromTo,
  cellCenter,
  distancePx,
  formatBearing,
  kmToPx,
  normalizeAngle,
  pxToKm,
  rayToMapEdge,
  roundKm,
  type Point,
} from '../game/geometry'
import { postPoint } from '../game/missionGeometry'
import {
  PLOT_POSTS,
  computePlotIntersections,
  missionPlots,
  type Plot,
  type PlotEntry,
  type PlotMap,
  type PlotPost,
  type PlotTool,
} from '../game/plotting'

interface TacticalMapProps {
  mission: Mission
  plots: PlotMap
  tool: PlotTool | null
  drawingEnabled: boolean
  hint: boolean
  impactCell?: string | null
  mapData?: TacticalMapData
  showIntersections?: boolean
  candidatePoints?: Point[]
  allowedPosts?: PlotPost[]
  selectedPost?: PlotPost | null
  onPlot: (post: PlotPost, plot: Plot) => void
  onCoach: (text: string) => void
}

interface DragState {
  post: PlotPost
  kind: PlotTool
  value: number
  point: Point
}

const polar = (origin: Point, degrees: number, radius: number) => {
  const rad = (degrees * Math.PI) / 180
  return {
    x: origin.x + Math.sin(rad) * radius,
    y: origin.y - Math.cos(rad) * radius,
  }
}

const snapBearing = (degrees: number) => Math.round(normalizeAngle(degrees)) % 360
const snapDistance = (px: number) => Math.min(9.5, Math.max(0.2, roundKm(pxToKm(px))))

export function TacticalMap({
  mission,
  plots,
  tool,
  drawingEnabled,
  hint,
  impactCell,
  mapData = DEFAULT_MAP_DATA,
  showIntersections = false,
  candidatePoints = [],
  allowedPosts = ['A', 'B'],
  selectedPost,
  onPlot,
  onCoach,
}: TacticalMapProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const clipId = `map-clip-${uid}`
  const patternId = `map-paper-${uid}`
  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const [drag, setDragState] = useState<DragState | null>(null)

  const impactPoint = impactCell ? cellCenter(impactCell) : null
  const hintPoint = mission.targetCell ? cellCenter(mission.targetCell) : null
  const hintPlots = hint ? missionPlots(mission) : null
  const plotEntries = Object.values(plots)
  const lastPlot = plotEntries[plotEntries.length - 1] ?? null
  const displayPlot = drag
    ? { post: drag.post, kind: drag.kind, value: drag.value }
    : lastPlot
  const overflowFor = (post: PlotPost, kind: PlotTool, value: number) => {
    if (kind !== 'distance') return false
    const origin = postPoint(post)
    const radius = kmToPx(value)
    return (
      origin.x - radius < 0 ||
      origin.x + radius > MAP_WIDTH ||
      origin.y - radius < 0 ||
      origin.y + radius > MAP_HEIGHT
    )
  }
  const displayOverflow = displayPlot
    ? overflowFor(displayPlot.post, displayPlot.kind, displayPlot.value)
    : false

  const setDrag = (next: DragState | null) => {
    dragRef.current = next
    setDragState(next)
  }

  const toMapPoint = (event: ReactPointerEvent<SVGSVGElement>): Point | null => {
    const svg = svgRef.current
    if (!svg) return null
    const matrix = svg.getScreenCTM()
    if (!matrix) return null
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const local = point.matrixTransform(matrix.inverse())
    return { x: local.x, y: local.y }
  }

  const nearestPost = (point: Point): PlotPost | null => {
    let best: PlotPost | null = null
    let bestDistance = 46
    for (const post of MAP_POSTS) {
      if (!allowedPosts.includes(post.id)) continue
      const distance = distancePx(point, { x: post.x, y: post.y })
      if (distance < bestDistance) {
        bestDistance = distance
        best = post.id
      }
    }
    return best
  }

  const valueAt = (post: PlotPost, kind: PlotTool, point: Point) => {
    const origin = postPoint(post)
    if (kind === 'bearing') {
      return snapBearing(bearingFromTo(origin, point))
    }
    return snapDistance(distancePx(origin, point))
  }

  const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!drawingEnabled) {
      onCoach('先打开观察哨电文，再开始标绘。')
      return
    }
    if (!tool) {
      onCoach('先在左栏选“方位线”或“距离圆”。')
      return
    }
    const point = toMapPoint(event)
    if (!point) return
    const post = selectedPost ?? nearestPost(point)
    if (!post) {
      onCoach(
        allowedPosts.length === 1
          ? `先选择 ${allowedPosts[0]} 哨位，再拖动观察。`
          : '先选择 A / B 哨位，或直接按住哨位拖出观测线。',
      )
      return
    }
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const value = valueAt(post, tool, point)
    setDrag({ post, kind: tool, value, point })
  }

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const current = dragRef.current
    if (!current) return
    const point = toMapPoint(event)
    if (!point) return
    event.preventDefault()
    setDrag({
      ...current,
      value: valueAt(current.post, current.kind, point),
      point,
    })
  }

  const handlePointerUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    const current = dragRef.current
    if (!current) return
    event.preventDefault()
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    onPlot(current.post, { kind: current.kind, value: current.value })
    setDrag(null)
  }

  const handlePointerCancel = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setDrag(null)
  }

  const renderPlot = (entry: PlotEntry, ghost = false) => {
    const origin = postPoint(entry.post)
    const key = `plot-${entry.post}-${entry.kind}${ghost ? '-ghost' : ''}`
    if (entry.kind === 'bearing') {
      const end = rayToMapEdge(origin, entry.value)
      const labelPoint = polar(origin, entry.value, 74)
      return (
        <g key={key} className={ghost ? 'plot-bearing is-ghost' : 'plot-bearing'}>
          <line
            x1={origin.x}
            y1={origin.y}
            x2={end.x}
            y2={end.y}
            stroke={ghost ? '#a67b45' : '#8f3c2d'}
            strokeOpacity={ghost ? 0.32 : 0.86}
            strokeWidth={ghost ? 1.2 : 1.7}
            strokeDasharray={ghost ? '3 7' : '8 5'}
          />
          <circle cx={end.x} cy={end.y} r="3" fill={ghost ? '#a67b45' : '#8f3c2d'} opacity={ghost ? 0.35 : 0.7} />
          <text x={labelPoint.x} y={labelPoint.y} textAnchor="middle" className={ghost ? 'plot-label is-ghost' : 'plot-label'}>
            {formatBearing(entry.value)}°
          </text>
        </g>
      )
    }
    const radius = kmToPx(entry.value)
    const labelPoint = polar(origin, 318, radius)
    return (
      <g key={key} className={ghost ? 'plot-circle is-ghost' : 'plot-circle'}>
        <circle
          cx={origin.x}
          cy={origin.y}
          r={radius}
          fill="none"
          stroke={ghost ? '#a67b45' : '#4f6c7a'}
          strokeOpacity={ghost ? 0.32 : 0.86}
          strokeWidth={ghost ? 1.2 : 1.7}
          strokeDasharray={ghost ? '3 7' : '7 5'}
        />
        <text x={labelPoint.x} y={labelPoint.y} textAnchor="middle" className={ghost ? 'plot-label circle is-ghost' : 'plot-label circle'}>
          {entry.value.toFixed(1)} km
        </text>
      </g>
    )
  }

  return (
    <div className="tactical-map">
      <svg
        ref={svgRef}
        className="tactical-map-svg"
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        role="application"
        aria-label={`战术地图：任务 ${mission.orderCode}`}
        style={{ touchAction: drawingEnabled && tool ? 'none' : 'pan-y' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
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
          {mapData.sea ? (
            <>
              <path d={mapData.sea.path} fill="#a9bdc1" fillOpacity="0.3" stroke="#5d7c84" strokeOpacity="0.25" strokeWidth="1.5" />
              <path d={mapData.sea.path} fill="none" stroke="#4e6970" strokeOpacity="0.14" strokeWidth="0.8" strokeDasharray="3 8" />
            </>
          ) : null}

          {mapData.river ? (
            <>
              <path d={mapData.river.path} fill="none" stroke="#6d8791" strokeOpacity="0.34" strokeWidth="30" strokeLinecap="round" />
              <path d={mapData.river.inner} fill="none" stroke="#8da4aa" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
              <path d={mapData.river.path} fill="none" stroke="#1f2a2d" strokeOpacity="0.12" strokeWidth="1" strokeLinecap="round" />
            </>
          ) : null}

          {mapData.roads.map((road) => (
            <g key={road.id}>
              <path d={road.d} fill="none" stroke="#7b6445" strokeOpacity="0.2" strokeWidth="4" strokeLinecap="round" />
              <path d={road.d} fill="none" stroke="#efe3c9" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="5 7" strokeLinecap="round" />
            </g>
          ))}

          {mapData.friendlyZone ? (
            <>
              <circle
                cx={mapData.friendlyZone.x}
                cy={mapData.friendlyZone.y}
                r={mapData.friendlyZone.r}
                fill="rgba(93, 116, 134, 0.06)"
                stroke="#5d7486"
                strokeOpacity="0.32"
                strokeWidth="1"
              />
              <text
                x={mapData.friendlyZone.x}
                y={mapData.friendlyZone.y - mapData.friendlyZone.r - 10}
                textAnchor="middle"
                className="map-label friendly"
              >
                {mapData.friendlyZone.label}
              </text>
            </>
          ) : null}

          {mapData.townBlocks.map((block, index) => (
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

          {mapData.barnBlock ? (
            <g>
              <rect
                x={mapData.barnBlock.x}
                y={mapData.barnBlock.y}
                width={mapData.barnBlock.w}
                height={mapData.barnBlock.h}
                rx={mapData.barnBlock.r}
                fill="rgba(73, 59, 39, 0.2)"
                stroke="#5d4a31"
                strokeOpacity="0.42"
              />
              <path
                d={`M${mapData.barnBlock.x + 5} ${mapData.barnBlock.y + 8}h${mapData.barnBlock.w - 10}M${mapData.barnBlock.x + 5} ${mapData.barnBlock.y + 18}h${mapData.barnBlock.w - 10}`}
                stroke="#5d4a31"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
            </g>
          ) : null}
          {mapData.quarryBlock ? (
            <g>
              <rect
                x={mapData.quarryBlock.x}
                y={mapData.quarryBlock.y}
                width={mapData.quarryBlock.w}
                height={mapData.quarryBlock.h}
                rx={mapData.quarryBlock.r}
                fill="rgba(73, 59, 39, 0.08)"
                stroke="#5d4a31"
                strokeOpacity="0.36"
                strokeDasharray="4 3"
              />
              <path
                d={`M${mapData.quarryBlock.x + 8} ${mapData.quarryBlock.y + mapData.quarryBlock.h - 8}l12-18 10 12 9-16 14 22`}
                fill="none"
                stroke="#5d4a31"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
            </g>
          ) : null}

          {mapData.contours?.map((path, index) => (
            <path
              key={`terrain-contour-${index}`}
              d={path}
              className="map-terrain-contour"
              fill="none"
            />
          ))}
          {mapData.ridge ? (
            <path d={mapData.ridge} className="map-terrain-ridge" fill="none" />
          ) : null}
          {mapData.trench ? (
            <path d={mapData.trench} className="map-terrain-trench" fill="none" />
          ) : null}
          {mapData.woods?.map((wood, index) => (
            <rect
              key={`wood-${index}`}
              x={wood.x}
              y={wood.y}
              width={wood.w}
              height={wood.h}
              rx={wood.r ?? 24}
              className="map-terrain-woods"
              fill="rgba(65, 82, 48, 0.16)"
              stroke="rgba(74, 91, 52, 0.38)"
            />
          ))}
          {mapData.fortress ? (
            <g className="map-terrain-fortress">
              <rect
                x={mapData.fortress.x}
                y={mapData.fortress.y}
                width={mapData.fortress.w}
                height={mapData.fortress.h}
                rx={mapData.fortress.r ?? 4}
                fill="rgba(103, 72, 40, 0.16)"
                stroke="rgba(119, 79, 39, 0.62)"
                strokeWidth="2"
                strokeDasharray="6 3"
              />
              <path
                d={`M${mapData.fortress.x + 18} ${mapData.fortress.y + mapData.fortress.h - 22}l22-34 20 22 18-30 24 42`}
                fill="none"
              />
            </g>
          ) : null}
          {mapData.tunnels?.map((tunnel, index) => (
            <g key={`tunnel-${index}`} className="map-terrain-tunnel">
              <circle
                cx={tunnel.x}
                cy={tunnel.y}
                r={tunnel.r ?? 24}
                fill="rgba(49, 60, 61, 0.08)"
                stroke="rgba(91, 111, 113, 0.55)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle
                cx={tunnel.x}
                cy={tunnel.y}
                r={Math.max(4, (tunnel.r ?? 24) * 0.35)}
                fill="rgba(45, 54, 55, 0.42)"
              />
            </g>
          ))}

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
              stroke="#5f7882"
              strokeOpacity={index === 0 || index === GRID_COLS ? 0.62 : 0.38}
              strokeWidth={index === 0 || index === GRID_COLS ? 1.9 : 1.35}
            />
          ))}
          {Array.from({ length: GRID_ROWS + 1 }, (_, index) => (
            <line
              key={`h-${index}`}
              x1={0}
              y1={index * CELL_SIZE}
              x2={MAP_WIDTH}
              y2={index * CELL_SIZE}
              stroke="#5f7882"
              strokeOpacity={index === 0 || index === GRID_ROWS ? 0.62 : 0.38}
              strokeWidth={index === 0 || index === GRID_ROWS ? 1.9 : 1.35}
            />
          ))}
          {Array.from({ length: GRID_COLS }, (_, col) => (
            <g key={`letter-${col}`}>
              <text x={col * CELL_SIZE + CELL_SIZE / 2} y={38} textAnchor="middle" className="map-coord">
                {String.fromCharCode(65 + col)}
              </text>
              <text x={col * CELL_SIZE + CELL_SIZE / 2} y={MAP_HEIGHT - 14} textAnchor="middle" className="map-coord">
                {String.fromCharCode(65 + col)}
              </text>
            </g>
          ))}
          {Array.from({ length: GRID_ROWS }, (_, row) => (
            <g key={`number-${row}`}>
              <text x={24} y={row * CELL_SIZE + CELL_SIZE / 2 + 6} textAnchor="middle" className="map-coord">
                {row + 1}
              </text>
              <text x={MAP_WIDTH - 24} y={row * CELL_SIZE + CELL_SIZE / 2 + 6} textAnchor="middle" className="map-coord">
                {row + 1}
              </text>
            </g>
          ))}
        </g>

        {hintPlots ? (
          <g className="map-hint-plots" pointerEvents="none">
            {Object.values(hintPlots).map((entry) => renderPlot(entry, true))}
            {hintPoint ? (
              <rect
                x={hintPoint.x - CELL_SIZE / 2 + 4}
                y={hintPoint.y - CELL_SIZE / 2 + 4}
                width={CELL_SIZE - 8}
                height={CELL_SIZE - 8}
                fill="rgba(199, 154, 90, 0.1)"
                stroke="#c79a5a"
                strokeOpacity="0.6"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            ) : null}
          </g>
        ) : null}

        <g className="map-plots" clipPath={`url(#${clipId})`} pointerEvents="none">
          {Object.values(plots).map((entry) => {
            if (drag?.post === entry.post && drag.kind === entry.kind) return null
            return renderPlot(entry)
          })}
          {drag ? (
            <g className={`plot-draft ${drag.kind === 'bearing' ? 'is-bearing' : 'is-circle'}`}>
              {drag.kind === 'bearing' ? (
                (() => {
                  const origin = postPoint(drag.post)
                  const end = rayToMapEdge(origin, drag.value)
                  const labelPoint = polar(origin, drag.value, 92)
                  return (
                    <>
                      <line
                        x1={origin.x}
                        y1={origin.y}
                        x2={end.x}
                        y2={end.y}
                        stroke="#d2a25e"
                        strokeOpacity="0.9"
                        strokeWidth="2"
                        strokeDasharray="6 4"
                      />
                      <text x={labelPoint.x} y={labelPoint.y} textAnchor="middle" className="plot-label is-draft">
                        {formatBearing(drag.value)}°
                      </text>
                    </>
                  )
                })()
              ) : (
                (() => {
                  const origin = postPoint(drag.post)
                  const radius = kmToPx(drag.value)
                  const labelPoint = polar(origin, 318, radius)
                  return (
                    <>
                      <line
                        x1={origin.x}
                        y1={origin.y}
                        x2={drag.point.x}
                        y2={drag.point.y}
                        stroke="#7d9ba4"
                        strokeOpacity="0.5"
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                      />
                      <circle
                        cx={origin.x}
                        cy={origin.y}
                        r={radius}
                        fill="none"
                        stroke="#8fb0b8"
                        strokeOpacity="0.9"
                        strokeWidth="2"
                        strokeDasharray="6 4"
                      />
                      <text x={labelPoint.x} y={labelPoint.y} textAnchor="middle" className="plot-label is-draft">
                        {drag.value.toFixed(1)} km
                      </text>
                    </>
                  )
                })()
              )}
              <circle cx={drag.point.x} cy={drag.point.y} r="5" className="plot-cursor" />
            </g>
          ) : null}
        </g>

        {showIntersections ? (
          <g className="map-intersections" pointerEvents="none">
            {computePlotIntersections(plots).map((point) => (
              <g key={`${point.x.toFixed(1)}-${point.y.toFixed(1)}`} transform={`translate(${point.x} ${point.y})`}>
                <circle r="11" className="map-intersection-ring" />
                <circle r="4" className="map-intersection-dot" />
              </g>
            ))}
          </g>
        ) : null}

        {candidatePoints.length > 0 ? (
          <g className="map-candidate-points" pointerEvents="none">
            {candidatePoints.map((point) => (
              <g key={`${point.x.toFixed(1)}-${point.y.toFixed(1)}`} transform={`translate(${point.x} ${point.y})`}>
                <circle r="7" className="map-candidate-ring" fill="none" />
                <circle r="3" className="map-candidate-dot" fill="#e3b877" />
              </g>
            ))}
          </g>
        ) : null}

        <g className="map-posts" pointerEvents="none">
          {MAP_POSTS.map((post) => {
            const active = drag?.post === post.id
            const hasPlot = Object.values(plots).some((entry) => entry.post === post.id)
            return (
              <g
                key={post.id}
                className={`map-post ${active ? 'is-active' : ''} ${selectedPost === post.id ? 'is-selected' : ''} ${hasPlot ? 'is-plotted' : ''} ${!allowedPosts.includes(post.id) ? 'is-disabled' : ''}`}
                transform={`translate(${post.x} ${post.y})`}
              >
                <circle r="26" className="post-hit" />
                <circle r="15" className="post-ring" />
                <path d="M0 -11 L10 9 L-10 9 Z" className="post-triangle" />
                <circle cx="0" cy="-16" r="2.4" className="post-antenna" />
                <text x="0" y={post.y > 360 ? -32 : 34} textAnchor="middle" className="post-label">
                  {post.id}
                </text>
              </g>
            )
          })}
        </g>

        {impactPoint ? (
          <g className="impact-marker" transform={`translate(${impactPoint.x} ${impactPoint.y})`}>
            <circle r="24" className="impact-glow" />
            <path d="M0 -30L6 -8 28 -4 8 4 14 30 0 12 -14 30 -8 4 -28 -4 -6 -8Z" className="impact-burst" />
            <circle r="3" className="impact-dot" />
          </g>
        ) : null}

        <g className="map-annotations" pointerEvents="none">
          {mapData.labels.map((label) => (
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

      {drag ? (
        <div
          className={`map-live-readout ${displayOverflow ? 'is-overflow' : ''}`}
          aria-live="polite"
        >
          <span className="map-live-kicker">当前读数</span>
          <strong>
            {drag.kind === 'bearing'
              ? `方位 ${formatBearing(drag.value)}°`
              : `距离 ${drag.value.toFixed(1)} km`}
          </strong>
          {displayOverflow ? <span className="map-live-warning">超出图幅</span> : null}
        </div>
      ) : null}

      <div className={`map-hover-readout ${displayOverflow ? 'is-overflow' : ''}`}>
        <span>
          {displayPlot
            ? `${displayPlot.kind === 'bearing' ? '方位' : '距离'} ${displayPlot.kind === 'bearing' ? `${formatBearing(displayPlot.value)}°` : `${displayPlot.value.toFixed(1)} km`}`
            : drawingEnabled
              ? selectedPost
                ? `从 ${selectedPost} 哨位拖出`
                : allowedPosts.length === 1
                  ? `先选择 ${allowedPosts[0]} 哨位`
                  : '先选择 A / B 哨位，或按住哨位拖出'
              : '先读观察哨电文'}
        </span>
        <span className="map-hover-scale">
          {displayOverflow ? '超出图幅 · ' : ''}比例 1 : 25 000
        </span>
      </div>
    </div>
  )
}
