import { cellCenter, type Point } from '../game/geometry'
import { POST_A, POST_B } from './map'

export type MissionId =
  | 'training1'
  | 'training2'
  | 'hospital'
  | 'stAnton1'
  | 'stAnton2'
  | 'stAnton3'
  | 'stAntonFlare'
  | 'chapter2Ship1'
  | 'chapter2Ship2'

export type AmmoCode = 'HE' | 'AP' | 'TEAR' | 'STAR'

export interface AmmoSpec {
  code: AmmoCode
  name: string
}

export const AMMO_TYPES: AmmoSpec[] = [
  { code: 'HE', name: '高爆弹' },
  { code: 'AP', name: '穿甲弹' },
  { code: 'TEAR', name: '催泪弹' },
  { code: 'STAR', name: '照明弹' },
]

export const AMMO_BY_CODE: Record<AmmoCode, AmmoSpec> = {
  HE: AMMO_TYPES[0],
  AP: AMMO_TYPES[1],
  TEAR: AMMO_TYPES[2],
  STAR: AMMO_TYPES[3],
}

export interface ObservationSpec {
  id: string
  post: 'A' | 'B' | 'C'
  kind: 'bearing' | 'distance'
  value: number
  label: string
}

export interface RedZone {
  x: number
  y: number
  r: number
  label: string
}

export interface Mission {
  id: MissionId
  title: string
  targetName: string
  targetDisplay: string
  orderCode: string
  ammo: AmmoCode
  ammoOptions?: AmmoCode[]
  defaultAmmo?: AmmoCode
  requiredAmmo?: AmmoCode
  wrongAmmoLine?: string
  wrongAmmoBadEnding?: boolean
  observerNote?: string
  directCoordinate?: string
  observations: [ObservationSpec, ObservationSpec]
  targetCell: string
  acceptedCells?: string[]
  confirmationLine?: string
  redZone: RedZone
  training: boolean
  thomasChatter?: boolean
  interceptFirstSubmit?: boolean
  coach: string[]
  successLine: string
  wrongLine: string
  hintLine: string
  firePrompt: string
  postFireLine?: string
}

const centerOf = (cell: string): Point => {
  const point = cellCenter(cell)
  if (!point) throw new Error(`未知方格：${cell}`)
  return point
}

const zone = (cell: string, r: number, label: string): RedZone => ({
  ...centerOf(cell),
  r,
  label,
})

export const MISSIONS: Record<MissionId, Mission> = {
  training1: {
    id: 'training1',
    title: '实弹炮击演习 · 第一目标',
    targetName: '废弃谷仓',
    targetDisplay: '第一目标',
    orderCode: 'T-01',
    ammo: 'HE',
    observations: [
      { id: 'A-bearing', post: 'A', kind: 'bearing', value: 44, label: '方位 044°' },
      { id: 'A-distance', post: 'A', kind: 'distance', value: 3.7, label: '距离 3.7 km' },
    ],
    targetCell: 'D3',
    redZone: zone('D3', 82, '演习目标区'),
    training: true,
    thomasChatter: true,
    coach: [
      '先打开观察哨电文',
      '选方位线，从 A 哨按住拖出',
      '换距离圆，仍从 A 哨按住拖出',
      '自己读出交点在哪一格',
      '输入方格编号，选 HE，长按提交',
    ],
    successLine: '确认命中。第一目标。',
    wrongLine: '等等，这个格不对。再看一眼报告。',
    hintLine: 'A 哨方位与距离只有一个交点。看 D 列和第 3 行。',
    firePrompt: '输入方格编号，选 HE，长按提交',
  },
  training2: {
    id: 'training2',
    title: '实弹炮击演习 · 第二目标',
    targetName: '旧采石场',
    targetDisplay: '第二目标',
    orderCode: 'T-02',
    ammo: 'HE',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 70, label: '方位 070°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 317, label: '方位 317°' },
    ],
    targetCell: 'F4',
    redZone: zone('F4', 82, '演习目标区'),
    training: true,
    coach: [
      '先打开观察哨电文',
      '选方位线，从 A 哨按住拖出',
      '再选方位线，从 B 哨按住拖出',
      '自己读出交点在哪一格',
      '输入方格编号，选 HE，长按提交',
    ],
    successLine: '确认命中。第二目标。',
    wrongLine: '这个格不对。重新看两条方位线。',
    hintLine: 'A 哨 070° 与 B 哨 317°，交点在 F 列第 4 行。',
    firePrompt: '两条方位线交会，长按提交',
  },
  stAnton1: {
    id: 'stAnton1',
    title: '圣安东实战 · 第一目标',
    targetName: '城北集结地',
    targetDisplay: '第一目标',
    orderCode: 'A-7 / 201',
    ammo: 'HE',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 24, label: '方位 024°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 309, label: '方位 309°' },
    ],
    targetCell: 'C2',
    redZone: zone('C2', 72, '目标区域'),
    training: false,
    coach: [],
    successLine: '确认命中。',
    wrongLine: '格号不对。重新核对两条方位线。',
    hintLine: 'A 哨与 B 哨的交点在 C 列第 2 行。',
    firePrompt: '标绘目标，输入方格编号，长按提交',
  },
  stAnton2: {
    id: 'stAnton2',
    title: '圣安东实战 · 第二目标',
    targetName: '城西弹药点',
    targetDisplay: '第二目标',
    orderCode: 'A-7 / 202',
    ammo: 'AP',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'AP',
    wrongAmmoLine: '命中。未有效杀伤。请确认弹种是否为穿甲弹。',
    observerNote: '注意：该弹药存放点有厚实掩体。建议使用穿甲弹。',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 20, label: '方位 020°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 287, label: '方位 287°' },
    ],
    targetCell: 'B4',
    redZone: zone('B4', 72, '目标区域'),
    training: false,
    coach: [],
    successLine: '确认命中。',
    wrongLine: '格号不对。重新核对两条方位线。',
    hintLine: 'A 哨与 B 哨的交点在 B 列第 4 行。',
    firePrompt: '标绘目标，选择 HE 或 AP，输入方格编号，长按提交',
  },
  stAnton3: {
    id: 'stAnton3',
    title: '圣安东实战 · 第三目标',
    targetName: '圣安东街指挥所',
    targetDisplay: '第三目标',
    orderCode: 'A-7 / 203',
    ammo: 'HE',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 65, label: '方位 065°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 303, label: '方位 303°' },
    ],
    targetCell: 'E4',
    acceptedCells: ['E4', 'D3', 'D4', 'D5', 'E3', 'E5', 'F3', 'F4', 'F5'],
    redZone: zone('E4', 72, '目标区域'),
    training: false,
    coach: [],
    successLine: '确认命中。',
    wrongLine: '这个格不在目标区域。重新核对。',
    hintLine: 'A 哨 065° 与 B 哨 303°，交点在 E 列第 4 行。',
    firePrompt: '标绘目标，输入方格编号，长按提交',
  },
  stAntonFlare: {
    id: 'stAntonFlare',
    title: '圣安东 · 广场照明弹',
    targetName: '中心广场上空',
    targetDisplay: '照明弹目标',
    orderCode: 'A-7 / 220',
    ammo: 'STAR',
    ammoOptions: ['HE', 'STAR'],
    requiredAmmo: 'STAR',
    wrongAmmoBadEnding: true,
    directCoordinate: 'D3',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 44, label: '方位 044°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 307, label: '方位 307°' },
    ],
    targetCell: 'D3',
    redZone: zone('D3', 72, '广场上空'),
    confirmationLine: '礼花已升空。',
    training: false,
    coach: [],
    successLine: '礼花已升空。',
    wrongLine: '坐标不对。观察哨报读的是 D3。',
    hintLine: '观察哨已直接报读 D3，无需方位交会。',
    firePrompt: '观察哨已给出坐标。选择 HE 或 STAR，输入方格编号，长按发射',
  },
  chapter2Ship1: {
    id: 'chapter2Ship1',
    title: '海峡炮击 · 第一艘船',
    targetName: '海峡停泊船只一',
    targetDisplay: '第一艘船',
    orderCode: 'A-8 / 301',
    ammo: 'HE',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 35, label: '方位 035°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 316, label: '方位 316°' },
    ],
    targetCell: 'D2',
    redZone: zone('D2', 72, '船只'),
    training: false,
    coach: [],
    successLine: '确认命中。',
    wrongLine: '这个格不对。重新核对两条方位线。',
    hintLine: 'A 哨 035° 与 B 哨 316°，交点在 D 列第 2 行。',
    firePrompt: '标绘船只，输入方格编号，长按提交',
  },
  chapter2Ship2: {
    id: 'chapter2Ship2',
    title: '海峡炮击 · 第二艘船',
    targetName: '海峡停泊船只二',
    targetDisplay: '第二艘船',
    orderCode: 'A-8 / 302',
    ammo: 'HE',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 70, label: '方位 070°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 317, label: '方位 317°' },
    ],
    targetCell: 'F4',
    redZone: zone('F4', 72, '船只'),
    training: false,
    coach: [],
    successLine: '确认命中。',
    wrongLine: '这个格不对。重新核对两条方位线。',
    hintLine: 'A 哨 070° 与 B 哨 317°，交点在 F 列第 4 行。',
    firePrompt: '标绘船只，输入方格编号，长按提交',
  },
  hospital: {
    id: 'hospital',
    title: '射击任务 · 前沿目标',
    targetName: '石桥镇外围建筑群',
    targetDisplay: '指定坐标',
    orderCode: 'A-7 / 114',
    ammo: 'HE',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 65, label: '方位 065°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 303, label: '方位 303°' },
    ],
    targetCell: 'E4',
    redZone: zone('E4', 92, '疑似观察哨'),
    training: false,
    interceptFirstSubmit: true,
    coach: [],
    successLine: '确认命中。',
    wrongLine: '这个格不对。重新核对方位线。',
    hintLine: 'A 哨 065° 与 B 哨 303°，交点在 E 列第 4 行。',
    firePrompt: '标绘目标，输入方格编号，选 HE，长按提交',
    postFireLine: '卡洛斯的手在发射按钮上停了一会儿。最终，他按了下去。',
  },
}

export const MISSION_LIST = [
  MISSIONS.training1,
  MISSIONS.training2,
  MISSIONS.hospital,
  MISSIONS.stAnton1,
  MISSIONS.stAnton2,
  MISSIONS.stAnton3,
  MISSIONS.stAntonFlare,
  MISSIONS.chapter2Ship1,
  MISSIONS.chapter2Ship2,
]

export const OBSERVATION_POSTS = {
  A: POST_A,
  B: POST_B,
}
