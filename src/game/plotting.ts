import type { Mission } from '../content/missions'
import {
  cellCodeFromPoint,
  computeIntersections,
  isPointInsideMap,
  type GeoObservation,
  type Point,
} from './geometry'
import { postPoint } from './missionGeometry'

export type PlotPost = 'A' | 'B'
export type PlotTool = 'bearing' | 'distance'

export interface Plot {
  kind: PlotTool
  value: number
}

export type PlotMap = Partial<Record<PlotPost, Plot>>

export const PLOT_POSTS: PlotPost[] = ['A', 'B']

export function plotToObservation(post: PlotPost, plot: Plot): GeoObservation {
  const origin = postPoint(post)
  return plot.kind === 'bearing'
    ? { kind: 'bearing', post: origin, degrees: plot.value }
    : { kind: 'distance', post: origin, km: plot.value }
}

export function computePlotIntersections(plots: PlotMap): Point[] {
  const entries = PLOT_POSTS.filter((post) => plots[post]).map((post) => ({
    post,
    plot: plots[post] as Plot,
  }))
  if (entries.length < 2) return []
  return computeIntersections(
    plotToObservation(entries[0].post, entries[0].plot),
    plotToObservation(entries[1].post, entries[1].plot),
  ).filter(isPointInsideMap)
}

export function missionPlots(mission: Mission): PlotMap {
  const plots: PlotMap = {}
  for (const observation of mission.observations) {
    if (observation.post !== 'A' && observation.post !== 'B') continue
    plots[observation.post] = {
      kind: observation.kind,
      value: observation.value,
    }
  }
  return plots
}

export function correctPlotIntersectionIndex(mission: Mission, points: Point[]): number {
  return points.findIndex((point) => cellCodeFromPoint(point) === mission.targetCell)
}
