import type { Mission, ObservationSpec } from '../content/missions'
import { MAP_POSTS } from '../content/map'
import {
  cellCodeFromPoint,
  cellFromPoint,
  computeIntersections,
  type GeoObservation,
  type Point,
} from './geometry'

export const postPoint = (post: ObservationSpec['post']): Point => {
  const found = MAP_POSTS.find((item) => item.id === post)
  if (!found) throw new Error(`未知哨位：${post}`)
  return { x: found.x, y: found.y }
}

export const toGeoObservation = (spec: ObservationSpec): GeoObservation =>
  spec.kind === 'bearing'
    ? { kind: 'bearing', post: postPoint(spec.post), degrees: spec.value }
    : { kind: 'distance', post: postPoint(spec.post), km: spec.value }

export function missionIntersections(mission: Mission): Point[] {
  const [a, b] = mission.observations
  return computeIntersections(toGeoObservation(a), toGeoObservation(b))
}

export function correctIntersectionIndex(mission: Mission, points: Point[]): number {
  return points.findIndex((point) => cellCodeFromPoint(point) === mission.targetCell)
}

export function intersectionCell(point: Point): string | null {
  return cellCodeFromPoint(point)
}

export function pointForCell(code: string): Point | null {
  const cell = cellFromPointCode(code)
  if (!cell) return null
  return {
    x: cell.col * 120 + 60,
    y: cell.row * 120 + 60,
  }
}

function cellFromPointCode(code: string) {
  const parsed = /^([A-H])([1-6])$/.exec(code)
  if (!parsed) return null
  return { col: parsed[1].charCodeAt(0) - 65, row: Number(parsed[2]) - 1 }
}

export function isPointInCell(point: Point, code: string): boolean {
  return cellCodeFromPoint(point) === code
}

export { cellFromPoint }
