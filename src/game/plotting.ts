import type { Mission } from '../content/missions'
import {
  cellCodeFromPoint,
  computeIntersections,
  distancePx,
  isPointInsideMap,
  type GeoObservation,
  type Point,
} from './geometry'
import { postPoint } from './missionGeometry'

export type PlotPost = 'A' | 'B' | 'C'
export type PlotTool = 'bearing' | 'distance'

export interface PlotEntry {
  post: PlotPost
  kind: PlotTool
  value: number
}

export type Plot = Omit<PlotEntry, 'post'>

export type PlotMap = Record<string, PlotEntry>

export const PLOT_POSTS: PlotPost[] = ['A', 'B', 'C']

export const plotKey = (post: PlotPost, kind: PlotTool) => `${post}-${kind}`

export function plotToObservation(entry: PlotEntry): GeoObservation {
  const origin = postPoint(entry.post)
  return entry.kind === 'bearing'
    ? { kind: 'bearing', post: origin, degrees: entry.value }
    : { kind: 'distance', post: origin, km: entry.value }
}

export function computePlotIntersections(plots: PlotMap): Point[] {
  const entries = Object.values(plots)
  const points: Point[] = []
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const hits = computeIntersections(
        plotToObservation(entries[i]),
        plotToObservation(entries[j]),
      ).filter(isPointInsideMap)
      for (const point of hits) {
        if (!points.some((existing) => distancePx(existing, point) < 1)) {
          points.push(point)
        }
      }
    }
  }
  return points
}

export function missionPlots(mission: Mission): PlotMap {
  const plots: PlotMap = {}
  for (const observation of mission.observations) {
    if (observation.post !== 'A' && observation.post !== 'B') continue
    plots[plotKey(observation.post, observation.kind)] = {
      post: observation.post,
      kind: observation.kind,
      value: observation.value,
    }
  }
  return plots
}

export function correctPlotIntersectionIndex(mission: Mission, points: Point[]): number {
  return points.findIndex((point) => cellCodeFromPoint(point) === mission.targetCell)
}
