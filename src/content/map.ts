import type { Point } from '../game/geometry'

export interface MapPost {
  id: 'A' | 'B' | 'C'
  label: string
  x: number
  y: number
  disabled?: boolean
}

export interface TownBlock {
  x: number
  y: number
  w: number
  h: number
  r?: number
  filled?: boolean
}

export interface MapLabel {
  x: number
  y: number
  text: string
  kind: 'town' | 'terrain' | 'target' | 'road'
  anchor?: 'start' | 'middle' | 'end'
}

export const MAP_POSTS: MapPost[] = [
  { id: 'A', label: 'A 哨', x: 110, y: 620 },
  { id: 'B', label: 'B 哨', x: 850, y: 620 },
  { id: 'C', label: 'C 哨', x: 850, y: 110, disabled: true },
]

export const POST_A: Point = { x: 110, y: 620 }
export const POST_B: Point = { x: 850, y: 620 }
export const POST_C: Point = { x: 850, y: 110 }

export const FRIENDLY_ZONE = {
  x: 110,
  y: 620,
  r: 82,
  label: '铁巢',
}

export const RIVER_PATH =
  'M -30 150 C 130 185, 205 280, 340 315 S 540 405, 675 505 S 875 600, 990 615'

export const RIVER_PATH_INNER =
  'M -30 160 C 130 195, 210 290, 345 325 S 545 415, 680 515 S 878 610, 990 625'

export const ROADS = [
  {
    id: 'nest-to-town',
    d: 'M 110 620 C 225 600, 350 520, 472 452',
    label: '铁巢补给道',
  },
  {
    id: 'town-to-south',
    d: 'M 600 462 C 700 520, 780 580, 850 620',
    label: '南下公路',
  },
  {
    id: 'town-to-north',
    d: 'M 588 396 C 690 300, 780 198, 850 110',
    label: '北岭支线',
  },
]

export const TOWN_BLOCKS: TownBlock[] = [
  { x: 500, y: 372, w: 52, h: 36, r: 4 },
  { x: 566, y: 366, w: 62, h: 40, r: 5, filled: true },
  { x: 642, y: 378, w: 54, h: 44, r: 4 },
  { x: 512, y: 398, w: 72, h: 54, r: 5, filled: true },
  { x: 596, y: 448, w: 66, h: 48, r: 4 },
  { x: 674, y: 442, w: 58, h: 46, r: 5 },
  { x: 546, y: 510, w: 72, h: 32, r: 4 },
  { x: 628, y: 512, w: 50, h: 30, r: 4 },
  { x: 456, y: 456, w: 36, h: 48, r: 3 },
  { x: 700, y: 500, w: 34, h: 38, r: 3 },
]

export const BARN_BLOCK: TownBlock = { x: 392, y: 270, w: 58, h: 38, r: 3, filled: true }
export const QUARRY_BLOCK: TownBlock = { x: 636, y: 392, w: 52, h: 42, r: 2 }

export const MAP_LABELS: MapLabel[] = [
  { x: 610, y: 560, text: '石桥镇', kind: 'town', anchor: 'middle' },
  { x: 420, y: 258, text: '废弃谷仓', kind: 'target', anchor: 'middle' },
  { x: 662, y: 378, text: '旧采石场', kind: 'target', anchor: 'middle' },
  { x: 200, y: 275, text: '浅水河', kind: 'terrain', anchor: 'middle' },
  { x: 332, y: 572, text: '铁巢补给道', kind: 'road', anchor: 'middle' },
  { x: 752, y: 596, text: '南下公路', kind: 'road', anchor: 'middle' },
  { x: 718, y: 208, text: '北岭支线', kind: 'road', anchor: 'middle' },
]
