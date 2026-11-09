import { useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Mission } from '../content/missions'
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
  bearingFromTo,
  cellCenter,
  cellFromPoint,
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
  missionPlots,
  type Plot,
  type PlotMap,
  type PlotPost,
  type PlotTool,
} from '../game/plotting'
import { audio } from '../game/audio'

interface TacticalMapProps {
  mission: Mission
  plots: PlotMap
  tool: PlotTool | null
  drawingEnabled: boolean
  intersections: Point[]
  selectedIntersection: number | null
  selectedCell: string | null
  hoverCode: string | null
  hint: boolean
  impactCell?: string | null
  onPlot: (post: PlotPost, plot: Plot) => void
  onSelectIntersection: (index: number) => void
  onHoverCell: (code: string | null) => void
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

const snapBearing = (degrees: number) => (Math.round(normalizeAngle(degrees) * 2) / 2) % 360
const snapDistance = (px: number) => Math.min(9.5, Math.max(0.2, roundKm(pxToKm(px))))

export function TacticalMap({
  mission,
  plots,
  tool,
  drawingEnabled,
  intersections,
  selectedIntersection,
  selectedCell,
  hoverCode,
  hint,
  impactCell,
  onPlot,
  onSelectIntersection,
  onHoverCell,
  onCoach,
}: TacticalMapProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const clipId = `map-clip-${uid}`
  const patternId = `map-paper-${uid}`
  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const [drag, setDragState] = useState<DragState | null>(null)

  const impactPoint = impactCell ? cellCenter(impactCell) : null
  const highlightedCell = selectedCell ? cellCenter(selectedCell) : null
  const hintPoint = mission.targetCell ? cellCenter(mission.targetCell) : null
  const plottedCount = PLOT_POSTS.filter((post) => plots[post]).length
  const showIntersections = plottedCount === 2 && intersections.length > 0
  const hintPlots = hint ? missionPlots(mission) : null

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
      if (post.disabled || (post.id !== 'A' && post.id !== 'B')) continue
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
    const post = nearestPost(point)
    if (!post) {
      onCoach('从 A 或 B 观测哨上按住，拖出观测线。')
      return
    }
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const value = valueAt(post, tool, point)
    setDrag({ post, kind: tool, value, point })
    audio.synthClick()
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
    audio.playSfx('button', { volume: 0.24 })
  }

  const handlePointerCancel = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setDrag(null)
  }

  const renderPlot = (post: PlotPost, plot: Plot, ghost = false) => {
    const origin = postPoint(post)
    if (plot.kind === 'bearing') {
      const end = rayToMapEdge(origin, plot.value)
      const labelPoint = polar(origin, plot.value, 74)
      return (
        <g key={`plot-${post}${ghost ? '-ghost' : ''}`} className={ghost ? 'plot-bearing is-ghost' : 'plot-bearing'}>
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
            {formatBearing(plot.value)}°
          </text>
        </g>
      )
    }
    const radius = kmToPx(plot.value)
    const labelPoint = polar(origin, 318, radius)
    return (
      <g key={`plot-${post}${ghost ? '-ghost' : ''}`} className={ghost ? 'plot-circle is-ghost' : 'plot-circle'}>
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
          {plot.value.toFixed(1)} km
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
        aria-label={`战术地图：${mission.targetName}`}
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
            fill="rgba(93, 116, 134, 0.06)"
            stroke="#5d7486"
            strokeOpacity="0.32"
            strokeWidth="1"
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

        {hintPlots ? (
          <g className="map-hint-plots" pointerEvents="none">
            {PLOT_POSTS.map((post) => {
              const plot = hintPlots[post]
              return plot ? renderPlot(post, plot, true) : null
            })}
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
          {PLOT_POSTS.map((post) => {
            if (drag?.post === post) return null
            const plot = plots[post]
            return plot ? renderPlot(post, plot) : null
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

        <g className="map-posts" pointerEvents="none">
          {MAP_POSTS.map((post) => {
            const active = drag?.post === post.id
            const hasPlot = Boolean(plots[post.id as PlotPost])
            return (
              <g
                key={post.id}
                className={`map-post ${active ? 'is-active' : ''} ${hasPlot ? 'is-plotted' : ''} ${post.disabled ? 'is-disabled' : ''}`}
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

        {showIntersections
          ? intersections.map((point, index) => {
              const selected = selectedIntersection === index
              const cell = cellFromPoint(point)
              const hinted = hint && cell?.code === mission.targetCell
              return (
                <g
                  key={`intersection-${index}`}
                  className={`map-marker ${selected ? 'is-selected' : ''} ${hinted ? 'is-hint' : ''}`}
                  transform={`translate(${point.x} ${point.y})`}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation()
                    audio.playSfx('button', { volume: 0.3 })
                    onSelectIntersection(index)
                  }}
                >
                  <circle r="28" className="marker-hit" />
                  <circle r="14" className="marker-ring" />
                  <path d="M-20 0H20M0 -20V20" className="marker-cross" />
                  <circle r="3.5" className="marker-dot" />
                  {selected ? <rect x="-10" y="-10" width="20" height="20" className="marker-square" /> : null}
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
        <span>
          {drag
            ? `${drag.kind === 'bearing' ? '方位线' : '距离圆'} ${drag.kind === 'bearing' ? `${formatBearing(drag.value)}°` : `${drag.value.toFixed(1)} km`}`
            : hoverCode
              ? `方格 ${hoverCode}`
              : drawingEnabled
                ? '从 A / B 哨位按住拖出'
                : '先读观察哨电文'}
        </span>
        <span className="map-hover-scale">比例 1 : 25 000</span>
      </div>
    </div>
  )
}
