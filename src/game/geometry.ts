export const GRID_COLS = 8
export const GRID_ROWS = 6
export const CELL_SIZE = 120
export const MAP_WIDTH = GRID_COLS * CELL_SIZE
export const MAP_HEIGHT = GRID_ROWS * CELL_SIZE
export const PX_PER_KM = 120

export interface Point {
  x: number
  y: number
}

export interface Cell {
  col: number
  row: number
  code: string
}

export type GeoObservation =
  | { kind: 'bearing'; post: Point; degrees: number }
  | { kind: 'distance'; post: Point; km: number }

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const normalizeAngle = (degrees: number) => ((degrees % 360) + 360) % 360

export const roundBearing = (degrees: number) => Math.round(normalizeAngle(degrees)) % 360

export const formatBearing = (degrees: number) =>
  String(roundBearing(degrees)).padStart(3, '0')

export const roundKm = (km: number) => Math.round(km * 10) / 10

export const distancePx = (a: Point, b: Point) =>
  Math.hypot(b.x - a.x, b.y - a.y)

export const pxToKm = (px: number) => px / PX_PER_KM

export const kmToPx = (km: number) => km * PX_PER_KM

export function bearingFromTo(from: Point, to: Point): number {
  const dx = to.x - from.x
  const dy = to.y - from.y
  return normalizeAngle((Math.atan2(dx, -dy) * 180) / Math.PI)
}

export function directionFromBearing(degrees: number): Point {
  const rad = (normalizeAngle(degrees) * Math.PI) / 180
  return { x: Math.sin(rad), y: -Math.cos(rad) }
}

export const isPointInsideMap = (p: Point) =>
  p.x >= 0 && p.x <= MAP_WIDTH && p.y >= 0 && p.y <= MAP_HEIGHT

/** 从哨位沿方位画到地图边缘，返回线段终点。 */
export function rayToMapEdge(origin: Point, degrees: number): Point {
  const dir = directionFromBearing(degrees)
  let best = Infinity
  if (dir.x > 1e-9) best = Math.min(best, (MAP_WIDTH - origin.x) / dir.x)
  if (dir.x < -1e-9) best = Math.min(best, -origin.x / dir.x)
  if (dir.y > 1e-9) best = Math.min(best, (MAP_HEIGHT - origin.y) / dir.y)
  if (dir.y < -1e-9) best = Math.min(best, -origin.y / dir.y)
  if (!Number.isFinite(best)) best = 0
  return { x: origin.x + dir.x * best, y: origin.y + dir.y * best }
}

/** 两条射线的交点；两条射线都必须朝交点方向。 */
export function lineLineIntersection(
  p1: Point,
  deg1: number,
  p2: Point,
  deg2: number,
): Point | null {
  const d1 = directionFromBearing(deg1)
  const d2 = directionFromBearing(deg2)
  const denom = d1.x * d2.y - d1.y * d2.x
  if (Math.abs(denom) < 1e-9) return null
  const dx = p2.x - p1.x
  const dy = p2.y - p1.y
  const t = (dx * d2.y - dy * d2.x) / denom
  const u = (dx * d1.y - dy * d1.x) / denom
  if (t <= 0 || u <= 0) return null
  return { x: p1.x + d1.x * t, y: p1.y + d1.y * t }
}

/** 射线与圆的交点，只保留射线正方向上的点。 */
export function rayCircleIntersections(
  origin: Point,
  degrees: number,
  center: Point,
  radius: number,
): Point[] {
  const dir = directionFromBearing(degrees)
  const ox = origin.x - center.x
  const oy = origin.y - center.y
  const b = 2 * (ox * dir.x + oy * dir.y)
  const c = ox * ox + oy * oy - radius * radius
  const disc = b * b - 4 * c
  if (disc < -1e-9) return []
  const root = Math.sqrt(Math.max(0, disc))
  const ts = [(-b - root) / 2, (-b + root) / 2].filter((t) => t > 0)
  return ts.map((t) => ({ x: origin.x + dir.x * t, y: origin.y + dir.y * t }))
}

export function computeIntersections(
  a: GeoObservation,
  b: GeoObservation,
): Point[] {
  const first = a.kind === 'bearing' ? a : b
  const second = a.kind === 'bearing' ? b : a
  if (first.kind === 'bearing' && second.kind === 'bearing') {
    const p = lineLineIntersection(first.post, first.degrees, second.post, second.degrees)
    return p ? [p] : []
  }
  if (first.kind === 'bearing' && second.kind === 'distance') {
    return rayCircleIntersections(
      first.post,
      first.degrees,
      second.post,
      kmToPx(second.km),
    )
  }
  return []
}

export function cellFromPoint(p: Point): Cell | null {
  const col = Math.floor(p.x / CELL_SIZE)
  const row = Math.floor(p.y / CELL_SIZE)
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null
  return { col, row, code: `${String.fromCharCode(65 + col)}${row + 1}` }
}

export function cellCenter(code: string): Point | null {
  const parsed = parseCellCode(code)
  if (!parsed) return null
  return {
    x: parsed.col * CELL_SIZE + CELL_SIZE / 2,
    y: parsed.row * CELL_SIZE + CELL_SIZE / 2,
  }
}

export function parseCellCode(code: string): Cell | null {
  const match = /^([A-H])([1-6])$/.exec(code.trim().toUpperCase())
  if (!match) return null
  const col = match[1].charCodeAt(0) - 65
  const row = Number(match[2]) - 1
  return { col, row, code: `${match[1]}${row + 1}` }
}

export function cellCodeFromPoint(p: Point): string | null {
  return cellFromPoint(p)?.code ?? null
}

export function distanceBetween(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function pointInCircle(p: Point, center: Point, radius: number): boolean {
  return distanceBetween(p, center) <= radius
}
