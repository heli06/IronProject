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
  { x: 500, y: 300, w: 52, h: 32, r: 4 },
  { x: 566, y: 326, w: 62, h: 38, r: 5, filled: true },
  { x: 642, y: 334, w: 54, h: 36, r: 4 },
  { x: 500, y: 340, w: 66, h: 26, r: 4 },
  { x: 674, y: 330, w: 58, h: 32, r: 5 },
  { x: 456, y: 530, w: 36, h: 28, r: 3 },
  { x: 546, y: 522, w: 72, h: 30, r: 4 },
  { x: 628, y: 524, w: 50, h: 28, r: 4 },
  { x: 700, y: 580, w: 34, h: 28, r: 3 },
]

export const BARN_BLOCK: TownBlock = { x: 392, y: 238, w: 58, h: 32, r: 3, filled: true }
export const QUARRY_BLOCK: TownBlock = { x: 636, y: 392, w: 52, h: 42, r: 2 }

export const MAP_LABELS: MapLabel[] = [
  { x: 610, y: 590, text: '石桥镇', kind: 'town', anchor: 'middle' },
  { x: 200, y: 275, text: '浅水河', kind: 'terrain', anchor: 'middle' },
  { x: 332, y: 572, text: '铁巢补给道', kind: 'road', anchor: 'middle' },
  { x: 752, y: 596, text: '南下公路', kind: 'road', anchor: 'middle' },
  { x: 718, y: 208, text: '北岭支线', kind: 'road', anchor: 'middle' },
]

export interface TacticalMapData {
  sea?: { path: string }
  river?: { path: string; inner: string }
  contours?: string[]
  ridge?: string
  trench?: string
  fortress?: { x: number; y: number; w: number; h: number; r?: number }
  tunnels?: { x: number; y: number; r?: number }[]
  woods?: TownBlock[]
  roads: { id: string; d: string }[]
  townBlocks: TownBlock[]
  barnBlock?: TownBlock
  quarryBlock?: TownBlock
  labels: MapLabel[]
  friendlyZone?: { x: number; y: number; r: number; label: string }
}

export const DEFAULT_MAP_DATA: TacticalMapData = {
  river: { path: RIVER_PATH, inner: RIVER_PATH_INNER },
  roads: ROADS,
  townBlocks: TOWN_BLOCKS,
  barnBlock: BARN_BLOCK,
  quarryBlock: QUARRY_BLOCK,
  labels: MAP_LABELS,
  friendlyZone: FRIENDLY_ZONE,
}

export const STRAIT_MAP: TacticalMapData = {
  sea: {
    path: 'M 0 0 H 960 V 470 C 820 455, 730 535, 480 535 C 230 535, 150 455, 0 470 Z',
  },
  roads: [{ id: 'coast-road', d: 'M 0 590 C 260 575, 700 575, 960 590' }],
  townBlocks: [
    { x: 80, y: 590, w: 120, h: 38, r: 4 },
    { x: 250, y: 600, w: 90, h: 32, r: 4, filled: true },
    { x: 580, y: 596, w: 110, h: 36, r: 4 },
    { x: 740, y: 590, w: 90, h: 38, r: 4 },
  ],
  labels: [
    { x: 480, y: 270, text: '海峡', kind: 'terrain', anchor: 'middle' },
    { x: 480, y: 680, text: '圣安东港', kind: 'town', anchor: 'middle' },
  ],
}

export const MOUNTAIN_MAP: TacticalMapData = {
  contours: [
    'M -40 210 C 120 170, 220 120, 390 130 S 570 230, 980 180',
    'M -40 270 C 120 230, 250 190, 390 205 S 580 300, 980 250',
    'M -40 330 C 140 300, 260 255, 405 275 S 590 365, 980 315',
    'M -40 390 C 150 365, 280 330, 425 345 S 610 425, 980 375',
    'M -40 450 C 160 430, 300 400, 450 415 S 640 485, 980 440',
    'M -40 510 C 180 490, 320 470, 475 485 S 660 545, 980 500',
  ],
  ridge: 'M 0 205 C 140 145, 260 115, 405 130 S 620 215, 960 155',
  trench: 'M 390 255 C 470 300, 520 350, 600 385 S 720 435, 820 470',
  fortress: { x: 240, y: 120, w: 120, h: 120, r: 4 },
  tunnels: [
    { x: 660, y: 420, r: 42 },
    { x: 720, y: 475, r: 22 },
    { x: 600, y: 385, r: 18 },
  ],
  woods: [
    { x: 80, y: 300, w: 120, h: 80, r: 30 },
    { x: 760, y: 300, w: 130, h: 90, r: 34 },
    { x: 150, y: 470, w: 100, h: 70, r: 24 },
  ],
  roads: [
    { id: 'mountain-road', d: 'M 60 690 C 220 620, 300 515, 410 450 S 590 330, 760 280' },
    { id: 'fortress-track', d: 'M 300 240 C 300 205, 300 175, 300 140' },
    { id: 'tunnel-track', d: 'M 470 440 C 540 430, 590 420, 640 420' },
  ],
  townBlocks: [],
  labels: [
    { x: 160, y: 235, text: '秃岭', kind: 'terrain', anchor: 'middle' },
    { x: 300, y: 102, text: '山体堡垒', kind: 'target', anchor: 'middle' },
    { x: 660, y: 500, text: '地道群', kind: 'target', anchor: 'middle' },
    { x: 820, y: 340, text: '碎石坡', kind: 'terrain', anchor: 'middle' },
    { x: 480, y: 570, text: '接近道路', kind: 'road', anchor: 'middle' },
    { x: 170, y: 550, text: '林地', kind: 'terrain', anchor: 'middle' },
    { x: 520, y: 300, text: '反斜面', kind: 'terrain', anchor: 'middle' },
  ],
  friendlyZone: { x: 110, y: 620, r: 82, label: '铁巢' },
}

export const ST_ANTON_MAP: TacticalMapData = {
  roads: [
    { id: 'main-east-west', d: 'M 0 360 H 960' },
    { id: 'main-north-south', d: 'M 480 0 V 720' },
    { id: 'north-ring', d: 'M 0 170 H 960' },
    { id: 'south-ring', d: 'M 0 500 H 960' },
    { id: 'west-avenue', d: 'M 210 0 V 720' },
    { id: 'east-avenue', d: 'M 760 0 V 720' },
  ],
  townBlocks: [
    { x: 70, y: 70, w: 140, h: 42, r: 4 },
    { x: 250, y: 58, w: 100, h: 46, r: 4, filled: true },
    { x: 390, y: 70, w: 130, h: 40, r: 4 },
    { x: 560, y: 62, w: 110, h: 48, r: 4 },
    { x: 710, y: 78, w: 150, h: 42, r: 4 },
    { x: 70, y: 230, w: 140, h: 44, r: 4 },
    { x: 260, y: 230, w: 120, h: 40, r: 4 },
    { x: 620, y: 230, w: 150, h: 42, r: 4 },
    { x: 760, y: 230, w: 120, h: 42, r: 4 },
    { x: 70, y: 420, w: 130, h: 42, r: 4 },
    { x: 260, y: 410, w: 150, h: 44, r: 4, filled: true },
    { x: 650, y: 410, w: 100, h: 42, r: 4 },
    { x: 780, y: 420, w: 110, h: 42, r: 4 },
    { x: 120, y: 540, w: 120, h: 40, r: 4 },
    { x: 300, y: 540, w: 140, h: 40, r: 4 },
    { x: 520, y: 540, w: 150, h: 40, r: 4 },
    { x: 700, y: 540, w: 110, h: 40, r: 4 },
  ],
  labels: [
    { x: 480, y: 350, text: '圣安东', kind: 'town', anchor: 'middle' },
    { x: 480, y: 680, text: '利伯塔控制区', kind: 'terrain', anchor: 'middle' },
  ],
}
