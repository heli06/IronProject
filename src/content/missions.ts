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
  | 'chapter4Round1'
  | 'chapter4Recon'
  | 'chapter4West'
  | 'chapter4WestD4'
  | 'chapter4West2'
  | 'chapter4East'
  | 'chapter4Confirmed'
  | 'chapter5Opening'
  | 'chapter5Fortress'
  | 'chapter5Tunnel'
  | 'chapter5Counterattack'
  | 'chapter6Uprising'
  | 'chapter6FinalBarrage'
  | 'chapter6Royal'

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

export interface MissionShot {
  requiredAmmo?: AmmoCode
  forcedMiss?: boolean
  line: string
  wrongAmmoLine?: string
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
  observerSignature?: string
  telegramDate?: string
  recommendedAmmoText?: string
  candidateCells?: string[]
  verificationObservation?: ObservationSpec
  shots?: MissionShot[]
  shotTargets?: string[]
  timeLimitSeconds?: number
  directCoordinate?: string
  observations: [ObservationSpec, ObservationSpec]
  targetCell: string
  acceptedCells?: string[]
  confirmationLine?: string
  confirmationLines?: Partial<Record<string, string>>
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
      '选方位线，再选择 A 哨',
      '在地图上拖出大致角度，松手后可微调',
      '换距离圆，仍选择 A 哨，拖出大致距离',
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
      '选方位线，先选择 A 哨，再拖出',
      '选方位线，再选择 B 哨，拖出另一条',
      '拖完可用 −/+ 微调',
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
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'HE',
    wrongAmmoLine: '命中，未有效杀伤。目标不是装甲单位。',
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
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'HE',
    wrongAmmoLine: '命中，未有效杀伤。目标不是装甲单位。',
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
    ammoOptions: ['HE', 'AP', 'STAR'],
    requiredAmmo: 'STAR',
    wrongAmmoBadEnding: true,
    directCoordinate: 'D3',
    recommendedAmmoText: 'STAR',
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
    wrongLine: '坐标不对。再核对电文。',
    hintLine: '电文给出的固定目标是 D3。',
    firePrompt: '根据电文输入方格编号，选择弹种，长按发射',
  },
  chapter2Ship1: {
    id: 'chapter2Ship1',
    title: '海峡炮击 · 第一艘船',
    targetName: '海峡停泊船只一',
    targetDisplay: '第一艘船',
    orderCode: 'A-8 / 301',
    ammo: 'HE',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'HE',
    wrongAmmoLine: '命中，未有效杀伤。商船不是装甲目标。',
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
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'HE',
    wrongAmmoLine: '命中，未有效杀伤。商船不是装甲目标。',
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
  chapter4Round1: {
    id: 'chapter4Round1',
    title: '圣安东反冲击 · 第一轮',
    targetName: '移动装甲集群',
    targetDisplay: '第一装甲集群',
    orderCode: 'A-9 / 401',
    ammo: 'AP',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'AP',
    wrongAmmoLine: '命中，未有效杀伤。装甲目标需要穿甲弹。',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 24, label: '方位 024°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 309, label: '方位 309°' },
    ],
    targetCell: 'D2',
    redZone: zone('D2', 72, '装甲集群'),
    observerNote: '装甲目标正在向东移动。基础交点算出后，请向东修正 1 格作为提前量。',
    training: false,
    coach: [],
    successLine: '命中，有效杀伤。但仍有残余敌人正在推进。',
    confirmationLine: '命中，有效杀伤。但仍有残余敌人正在推进。',
    wrongLine: '输入的是原交点。装甲目标正在移动，需要按观察哨提示向东修正。',
    hintLine: '交点 C2，装甲目标向东移动，向东修正一格为 D2。',
    firePrompt: '标绘基础交点，按提前量输入修正方格',
  },
  chapter4Recon: {
    id: 'chapter4Recon',
    title: '圣安东反冲击 · 第二轮标绘',
    targetName: '两个候选装甲目标',
    targetDisplay: '第二轮观察',
    orderCode: 'A-9 / 402A',
    ammo: 'AP',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 60, label: '方位 060°' },
      { id: 'B', post: 'B', kind: 'distance', value: 3.8, label: '距离 3.8 km' },
    ],
    targetCell: 'H2',
    redZone: zone('H2', 72, '候选目标'),
    candidateCells: ['D4', 'H2'],
    training: false,
    coach: [],
    successLine: '',
    wrongLine: '与观察哨记录不一致。',
    hintLine: '完成两条观测后，复核交点。',
    firePrompt: '完成 A/B 观测后复核交点',
  },
  chapter4West: {
    id: 'chapter4West',
    title: '圣安东反冲击 · 候选目标一',
    targetName: '候选装甲目标一',
    targetDisplay: '候选目标点一',
    orderCode: 'A-9 / 402',
    ammo: 'AP',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'AP',
    wrongAmmoLine: '命中，未有效杀伤。装甲目标需要穿甲弹。',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 60, label: '方位 060°' },
      { id: 'B', post: 'B', kind: 'distance', value: 3.8, label: '距离 3.8 km' },
    ],
    targetCell: 'D4',
    redZone: zone('D4', 72, '候选目标'),
    candidateCells: ['D4', 'H2'],
    acceptedCells: ['D4', 'H2'],
    training: false,
    coach: [],
    successLine: '炮弹命中，观察哨正在确认战果。',
    confirmationLine: '炮弹命中，观察哨正在确认战果。',
    confirmationLines: {
      D4: '炮弹命中 D4 区域，观察哨正在确认战果。',
      H2: '穿甲弹命中，H2 装甲目标起火。',
    },
    wrongLine: '这个格不是候选目标点。重新核对两个交点。',
    hintLine: 'A 哨 060° 与 B 哨 3.8 km，交点为 D4 和 H2。',
    firePrompt: '标绘两个候选交点，输入要射击的方格',
  },
  chapter4WestD4: {
    id: 'chapter4WestD4',
    title: '圣安东反冲击 · 补打候选目标',
    targetName: '候选装甲目标',
    targetDisplay: '候选目标点',
    orderCode: 'A-9 / 402C',
    ammo: 'AP',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'AP',
    wrongAmmoLine: '命中，未有效杀伤。装甲目标需要穿甲弹。',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 60, label: '方位 060°' },
      { id: 'B', post: 'B', kind: 'distance', value: 3.8, label: '距离 3.8 km' },
    ],
    targetCell: 'D4',
    redZone: zone('D4', 72, '候选目标'),
    candidateCells: ['D4', 'H2'],
    acceptedCells: ['D4'],
    training: false,
    coach: [],
    successLine: '炮弹命中 D4 区域，观察哨正在确认战果。',
    confirmationLine: '炮弹命中 D4 区域，观察哨正在确认战果。',
    wrongLine: '这个格不是剩余候选目标。重新核对两个交点。',
    hintLine: 'H2 已射击，剩余候选点是 D4。',
    firePrompt: '标绘剩余候选交点，输入要射击的方格',
  },
  chapter4West2: {
    id: 'chapter4West2',
    title: '圣安东反冲击 · 候选目标二',
    targetName: '候选装甲目标二',
    targetDisplay: '候选目标点二',
    orderCode: 'A-9 / 402B',
    ammo: 'AP',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'AP',
    wrongAmmoLine: '命中，未有效杀伤。装甲目标需要穿甲弹。',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 60, label: '方位 060°' },
      { id: 'B', post: 'B', kind: 'distance', value: 3.8, label: '距离 3.8 km' },
    ],
    targetCell: 'H2',
    redZone: zone('H2', 72, '候选目标'),
    candidateCells: ['D4', 'H2'],
    training: false,
    coach: [],
    successLine: '穿甲弹命中，H2 装甲目标起火。',
    confirmationLine: '穿甲弹命中，H2 装甲目标起火。',
    wrongLine: '这个格不是候选目标点。重新核对两个交点。',
    hintLine: '还有另一个候选点 H2。完成射击。',
    firePrompt: '标绘另一个候选交点，输入要射击的方格',
  },
  chapter4East: {
    id: 'chapter4East',
    title: '圣安东反冲击 · 建筑区催泪弹',
    targetName: '建筑内伴随步兵',
    targetDisplay: '街边建筑区',
    orderCode: 'A-9 / 403',
    ammo: 'TEAR',
    ammoOptions: ['HE', 'AP', 'TEAR'],
    requiredAmmo: 'TEAR',
    wrongAmmoLine: '未有效清除步兵。催泪弹才能把敌军熏出建筑。',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 60, label: '方位 060°' },
      { id: 'B', post: 'B', kind: 'distance', value: 3.8, label: '距离 3.8 km' },
    ],
    targetCell: 'H2',
    redZone: zone('H2', 72, '建筑区'),
    candidateCells: ['D4', 'H2'],
    observerNote: '步兵退守 H2 街边建筑，催泪弹目标为 H2。',
    training: false,
    coach: [],
    successLine: '催泪弹命中建筑区。',
    confirmationLine: '催泪弹命中建筑区。',
    wrongLine: '这个格不是建筑区。重新核对步兵藏身位置。',
    hintLine: '催泪弹应打向 H2 建筑区。',
    firePrompt: '装填催泪弹，标定建筑区，输入方格编号',
  },
  chapter5Opening: {
    id: 'chapter5Opening',
    title: '攻坚 · 堡垒试射',
    targetName: '山头堡垒',
    targetDisplay: '山头堡垒',
    orderCode: 'A-10 / 501',
    ammo: 'AP',
    ammoOptions: ['HE', 'AP'],
    directCoordinate: 'C2',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 24, label: '方位 024°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 309, label: '方位 309°' },
    ],
    targetCell: 'C2',
    redZone: zone('C2', 82, '山头堡垒'),
    recommendedAmmoText: 'AP',
    observerSignature: 'B 哨 · 费尔南',
    telegramDate: '王历四十七年 十月四日',
    training: false,
    coach: [],
    shots: [
      { forcedMiss: true, line: '炮弹落在堡垒前方。偏了。' },
      { forcedMiss: true, line: '第二发仍然偏出。没有命中。' },
    ],
    successLine: '',
    wrongLine: '坐标不对。再核对电文。',
    hintLine: '电文给出的固定目标是 C2。',
    firePrompt: '根据电文输入方格编号，选择弹种',
  },
  chapter5Fortress: {
    id: 'chapter5Fortress',
    title: '攻坚 · 堡垒摧毁',
    targetName: '山头堡垒',
    targetDisplay: '山头堡垒',
    orderCode: 'A-10 / 502',
    ammo: 'AP',
    ammoOptions: ['HE', 'AP'],
    directCoordinate: 'C2',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 24, label: '方位 024°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 309, label: '方位 309°' },
    ],
    targetCell: 'C2',
    redZone: zone('C2', 82, '山头堡垒'),
    recommendedAmmoText: 'AP',
    observerSignature: 'B 哨 · 费尔南',
    telegramDate: '王历四十七年 十月四日',
    training: false,
    coach: [],
    shots: [
      {
        requiredAmmo: 'AP',
        line: '第一发命中。堡垒外壁脱落。继续补射。',
        wrongAmmoLine: '弹种选择错误。装甲目标需要使用穿甲弹。',
      },
      {
        requiredAmmo: 'AP',
        line: '第二发命中。堡垒内部冒出浓烟。继续补射。',
        wrongAmmoLine: '弹种选择错误。装甲目标需要使用穿甲弹。',
      },
      {
        requiredAmmo: 'AP',
        line: '第三发命中。弹药库殉爆。无需补射。',
        wrongAmmoLine: '弹种选择错误。装甲目标需要使用穿甲弹。',
      },
    ],
    successLine: '',
    wrongAmmoLine: '弹种选择错误。装甲目标需要使用穿甲弹。',
    wrongLine: '坐标不对。再核对电文。',
    hintLine: '电文给出的固定目标是 C2。',
    firePrompt: '根据电文输入方格编号，选择弹种',
  },
  chapter5Tunnel: {
    id: 'chapter5Tunnel',
    title: '攻坚 · 地道群',
    targetName: '地道通风口',
    targetDisplay: '地道群',
    orderCode: 'A-10 / 503',
    ammo: 'TEAR',
    ammoOptions: ['HE', 'AP', 'TEAR'],
    directCoordinate: 'F4',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 35, label: '方位 035°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 316, label: '方位 316°' },
    ],
    targetCell: 'F4',
    redZone: zone('F4', 82, '地道群'),
    recommendedAmmoText: '先 TEAR，后 HE',
    observerSignature: 'B 哨 · 费尔南',
    telegramDate: '王历四十七年 十月四日',
    training: false,
    coach: [],
    shots: [
      {
        requiredAmmo: 'TEAR',
        line: '催泪弹落入地道。敌军被迫撤出。',
        wrongAmmoLine: '弹种选择错误。地道需要催泪弹。',
      },
      {
        requiredAmmo: 'HE',
        line: '高爆弹覆盖出口。敌军被消灭。',
        wrongAmmoLine: '弹种选择错误。地道出口需要高爆弹。',
      },
    ],
    successLine: '',
    wrongAmmoLine: '弹种选择错误。地道目标需要按顺序选择弹种。',
    wrongLine: '坐标不对。再核对电文。',
    hintLine: '电文给出的固定目标是 F4。',
    firePrompt: '根据电文输入方格编号，按顺序选择弹种',
  },
  chapter5Counterattack: {
    id: 'chapter5Counterattack',
    title: '攻坚 · 反冲锋补射',
    targetName: '反冲锋步兵群',
    targetDisplay: '地道外步兵群',
    orderCode: 'A-10 / 504',
    ammo: 'HE',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'HE',
    wrongAmmoLine: '命中，未有效杀伤。步兵群需要高爆弹。',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 82, label: '方位 082°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 293, label: '方位 293°' },
    ],
    targetCell: 'D5',
    redZone: zone('D5', 82, '反冲锋步兵群'),
    observerNote: '基础交点算出后，向西修正 2 格，作为步兵群位置。',
    observerSignature: 'B 哨 · 费尔南',
    telegramDate: '王历四十七年 十月四日',
    training: false,
    coach: [],
    successLine: '命中。反冲锋被压制。',
    wrongLine: '这个格不对。重新核对基础交点和向西修正。',
    hintLine: '基础交点 F5，向西修正 2 格为 D5。',
    firePrompt: '标绘目标，按向西 2 格修正，输入方格编号',
  },
  chapter6Uprising: {
    id: 'chapter6Uprising',
    title: '最后一夜 · 指挥所压制',
    targetName: '将军指挥所',
    targetDisplay: '将军指挥所',
    orderCode: 'A-11 / 601',
    ammo: 'TEAR',
    ammoOptions: ['HE', 'AP', 'TEAR'],
    requiredAmmo: 'TEAR',
    wrongAmmoLine: '弹种错误，指挥所没有被覆盖。',
    directCoordinate: 'A4',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 346, label: '方位 346°' },
      { id: 'B', post: 'B', kind: 'distance', value: 6.8, label: '距离 6.8 km' },
    ],
    targetCell: 'A4',
    redZone: zone('A4', 60, '将军指挥所'),
    observerSignature: 'B 哨 · 费尔南',
    telegramDate: '王历四十七年 十月六日',
    recommendedAmmoText: 'TEAR',
    training: false,
    coach: [],
    shots: [
      { requiredAmmo: 'TEAR', line: '第一发催泪弹落地，将军指挥所卫队开始慌乱。' },
      { requiredAmmo: 'TEAR', line: '第二发催泪弹打进了将军指挥所，不少人开始逃窜。' },
      { requiredAmmo: 'TEAR', line: '第三发催泪弹成功掩护利伯塔突击小队展开进攻。' },
    ],
    shotTargets: ['A4', 'A3', 'A5'],
    timeLimitSeconds: 90,
    successLine: '',
    wrongLine: '坐标不对。将军指挥所不在这个格。',
    hintLine: '将军指挥所在 A4、A3、A5。',
    firePrompt: '依次输入将军指挥所坐标，选择 TEAR',
  },
  chapter6FinalBarrage: {
    id: 'chapter6FinalBarrage',
    title: '最后一夜 · 总攻',
    targetName: '阿尔塔米拉城区',
    targetDisplay: '首府建筑群',
    orderCode: 'A-11 / 602',
    ammo: 'HE',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'HE',
    wrongAmmoLine: '弹种错误，建筑群没有被摧毁。',
    directCoordinate: 'C2',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 24, label: '方位 024°' },
      { id: 'B', post: 'B', kind: 'bearing', value: 309, label: '方位 309°' },
    ],
    targetCell: 'C2',
    redZone: zone('C2', 82, '首府城区'),
    observerSignature: 'B 哨 · 费尔南',
    telegramDate: '王历四十七年 十月六日',
    recommendedAmmoText: 'HE',
    training: false,
    coach: [],
    shots: [
      { requiredAmmo: 'HE', line: '国家图书馆的穹顶在爆炸中塌落。' },
      { requiredAmmo: 'HE', line: '首府博物馆的正面外墙被掀开。' },
      { requiredAmmo: 'HE', line: '圣维拉尔多大教堂的钟楼折断。' },
      { requiredAmmo: 'HE', line: '利伯塔大学的主楼起火。' },
      { requiredAmmo: 'HE', line: '消防总局的屋顶坍塌。' },
      { requiredAmmo: 'HE', line: '利伯塔中央银行的立面被炸穿。' },
    ],
    shotTargets: ['C2', 'D2', 'E2', 'C4', 'D4', 'E4'],
    successLine: '',
    wrongLine: '坐标不对。按清单输入下一个建筑群。',
    hintLine: '按总攻清单逐格输入。',
    firePrompt: '按清单逐格输入，选择 HE',
  },
  chapter6Royal: {
    id: 'chapter6Royal',
    title: '最后一夜 · 白色炮弹',
    targetName: '利伯塔守军指挥所',
    targetDisplay: '利伯塔守军指挥所',
    orderCode: 'A-11 / 603',
    ammo: 'TEAR',
    ammoOptions: ['HE', 'AP', 'TEAR'],
    requiredAmmo: 'TEAR',
    wrongAmmoLine: '弹种错误。监察处要求的是催泪弹。',
    directCoordinate: 'G5',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 60, label: '方位 060°' },
      { id: 'B', post: 'B', kind: 'distance', value: 3.8, label: '距离 3.8 km' },
    ],
    targetCell: 'G5',
    redZone: zone('G5', 82, '利伯塔守军指挥所'),
    observerSignature: '王室军事监察处',
    telegramDate: '王历四十七年 十月六日',
    recommendedAmmoText: 'TEAR',
    training: false,
    coach: [],
    successLine: '催泪弹落在利伯塔守军指挥所。',
    wrongLine: '坐标不对。电文指定的是 G5，利伯塔守军指挥所。',
    hintLine: '电文指定 G5，利伯塔守军指挥所。',
    firePrompt: '输入 G5，选择 TEAR',
  },
  chapter4Confirmed: {
    id: 'chapter4Confirmed',
    title: '圣安东反冲击 · 第三哨核实',
    targetName: '城东确认装甲目标',
    targetDisplay: '第三哨核实',
    orderCode: 'A-9 / 404',
    ammo: 'AP',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'AP',
    wrongAmmoLine: '命中，未有效杀伤。装甲目标需要穿甲弹。',
    observations: [
      { id: 'A', post: 'A', kind: 'bearing', value: 60, label: '方位 060°' },
      { id: 'B', post: 'B', kind: 'distance', value: 3.8, label: '距离 3.8 km' },
    ],
    verificationObservation: {
      id: 'C-distance',
      post: 'C',
      kind: 'distance',
      value: 0.6,
      label: '距离 0.6 km',
    },
    candidateCells: ['D4', 'H2'],
    targetCell: 'H2',
    redZone: zone('H2', 72, '确认目标'),
    observerSignature: 'C 哨 · 罗哈斯',
    telegramDate: '王历四十七年 九月二十八日',
    training: false,
    coach: [],
    successLine: '穿甲弹命中，装甲目标起火。',
    confirmationLine: '穿甲弹命中，装甲目标起火。',
    wrongLine: '这个格不是确认目标点。重新核对第三哨数据。',
    hintLine: 'C 哨距离 0.6 km，候选点中只有 H2 落在距离圆上。',
    firePrompt: '用 C 哨距离排除错误候选点，输入目标方格',
  },
  hospital: {
    id: 'hospital',
    title: '射击任务 · 前沿目标',
    targetName: '石桥镇外围建筑群',
    targetDisplay: '指定坐标',
    orderCode: 'A-7 / 114',
    ammo: 'HE',
    ammoOptions: ['HE', 'AP'],
    requiredAmmo: 'HE',
    wrongAmmoLine: '命中，未有效杀伤。该目标是软目标。',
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
    postFireLine: '卡洛斯的手在复核确认按钮上停了一会儿。最终，他按了下去。',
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
  MISSIONS.chapter4Round1,
  MISSIONS.chapter4Recon,
  MISSIONS.chapter4West,
  MISSIONS.chapter4WestD4,
  MISSIONS.chapter4West2,
  MISSIONS.chapter4East,
  MISSIONS.chapter4Confirmed,
  MISSIONS.chapter5Opening,
  MISSIONS.chapter5Fortress,
  MISSIONS.chapter5Tunnel,
  MISSIONS.chapter5Counterattack,
  MISSIONS.chapter6Uprising,
  MISSIONS.chapter6FinalBarrage,
  MISSIONS.chapter6Royal,
]

export const OBSERVATION_POSTS = {
  A: POST_A,
  B: POST_B,
}
