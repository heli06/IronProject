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
  'M -30 150 C 90 175, 155 255, 245 300 S 345 420, 320 535 S 275 670, 260 750'

export const RIVER_PATH_INNER =
  'M -30 160 C 95 185, 160 265, 250 310 S 355 430, 330 545 S 285 680, 270 760'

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
    d: 'M 600 462 C 700 470, 760 430, 800 360 S 860 200, 850 110',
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
  // E4 医院主楼，序章医院任务的目标点
  { x: 506, y: 392, w: 68, h: 52, r: 4, filled: true },
]

export const BARN_BLOCK: TownBlock = { x: 392, y: 238, w: 58, h: 32, r: 3, filled: true }
export const QUARRY_BLOCK: TownBlock = { x: 636, y: 392, w: 52, h: 42, r: 2 }

export const MAP_LABELS: MapLabel[] = [
  { x: 610, y: 590, text: '石桥镇', kind: 'town', anchor: 'middle' },
  { x: 200, y: 275, text: '浅水河', kind: 'terrain', anchor: 'middle' },
  { x: 332, y: 572, text: '铁巢补给道', kind: 'road', anchor: 'middle' },
  { x: 752, y: 596, text: '南下公路', kind: 'road', anchor: 'middle' },
  { x: 825, y: 270, text: '北岭支线', kind: 'road', anchor: 'middle' },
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

export const ALTAMIRA_MAP: TacticalMapData = {
  roads: [
    { id: 'altamira-main', d: 'M 0 390 C 180 380, 330 360, 480 365 S 760 390, 960 370' },
    { id: 'altamira-north', d: 'M -30 185 C 180 170, 380 190, 600 180 S 800 170, 990 190' },
    { id: 'altamira-east', d: 'M 920 0 C 900 180, 910 300, 920 420 S 900 600, 920 720' },
  ],
  townBlocks: [
    { x: 70, y: 70, w: 130, h: 70, r: 4 },
    { x: 240, y: 60, w: 120, h: 64, r: 4 },
    { x: 400, y: 80, w: 150, h: 80, r: 4 },
    { x: 620, y: 60, w: 130, h: 70, r: 4 },
    { x: 790, y: 80, w: 100, h: 60, r: 4 },
    { x: 90, y: 220, w: 140, h: 72, r: 4 },
    { x: 280, y: 210, w: 160, h: 82, r: 4 },
    { x: 500, y: 220, w: 140, h: 70, r: 4 },
    { x: 690, y: 210, w: 170, h: 78, r: 4 },
    { x: 80, y: 410, w: 160, h: 80, r: 4 },
    { x: 290, y: 420, w: 130, h: 66, r: 4 },
    { x: 500, y: 410, w: 150, h: 84, r: 4 },
    { x: 710, y: 420, w: 150, h: 72, r: 4 },
    { x: 120, y: 560, w: 130, h: 70, r: 4 },
    { x: 330, y: 550, w: 140, h: 74, r: 4 },
    { x: 540, y: 560, w: 150, h: 68, r: 4 },
    { x: 760, y: 550, w: 120, h: 70, r: 4 },
    // 避难所本身的建筑，避免只有地名没有实体
    { x: 198, y: 470, w: 74, h: 38, r: 4, filled: true },
  ],
  labels: [
    { x: 480, y: 340, text: '阿尔塔米拉', kind: 'town', anchor: 'middle' },
    { x: 480, y: 680, text: '利伯塔首府', kind: 'terrain', anchor: 'middle' },
    { x: 660, y: 470, text: '阿尔塔米拉小学', kind: 'town', anchor: 'middle' },
    { x: 235, y: 500, text: '避难所', kind: 'terrain', anchor: 'middle' },
    { x: 160, y: 400, text: '中央大道', kind: 'road', anchor: 'middle' },
  ],
  friendlyZone: { x: 110, y: 620, r: 82, label: '铁巢' },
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
    { id: 'fortress-track', d: 'M 300 340 C 300 310, 300 275, 300 246' },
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
    { x: 70, y: 70, w: 136, h: 42, r: 4 },
    { x: 250, y: 58, w: 100, h: 46, r: 4, filled: true },
    { x: 390, y: 70, w: 86, h: 40, r: 4 },
    { x: 560, y: 62, w: 110, h: 48, r: 4 },
    { x: 780, y: 78, w: 80, h: 42, r: 4 },
    { x: 70, y: 230, w: 136, h: 44, r: 4 },
    { x: 260, y: 230, w: 120, h: 40, r: 4 },
    { x: 620, y: 230, w: 136, h: 42, r: 4 },
    { x: 780, y: 230, w: 100, h: 42, r: 4 },
    { x: 70, y: 420, w: 130, h: 42, r: 4 },
    { x: 780, y: 420, w: 110, h: 42, r: 4 },
    { x: 120, y: 540, w: 86, h: 40, r: 4 },
    { x: 300, y: 540, w: 140, h: 40, r: 4 },
    { x: 700, y: 540, w: 56, h: 40, r: 4 },
    // E4 卡洛斯妹妹家，周围保持空旷
    { x: 506, y: 400, w: 72, h: 52, r: 4, filled: true },
  ],
  woods: [
    { x: 370, y: 380, w: 90, h: 70, r: 6 },
    { x: 620, y: 390, w: 90, h: 60, r: 6 },
    { x: 470, y: 500, w: 130, h: 55, r: 6 },
  ],
  labels: [
    { x: 480, y: 350, text: '圣安东', kind: 'town', anchor: 'middle' },
    { x: 145, y: 465, text: '居民区', kind: 'terrain', anchor: 'middle' },
    { x: 480, y: 680, text: '利伯塔控制区', kind: 'terrain', anchor: 'middle' },
  ],
}
