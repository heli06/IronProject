import type {
  Checkpoint,
  EndingId,
  Progress,
  ReconDraft,
  SaveData,
  Settings,
  StoryChapterId,
  StoryFlags,
  StoryMeta,
  TextSpeed,
} from './types'
import { UI_COPY } from '../content/copy'
import { sdk } from './platform'
import {
  IQIYI_SAVE_KEY,
  iqiyiStorageGet,
  iqiyiStorageSet,
  isIqiyiEnvironment,
} from './iqiyi'

export const SAVE_SCHEMA = 1
export const SAVE_GAME = 'beneath-the-turret'
export const SAVE_NAMESPACE = 'beneath-the-turret'
export const MAX_PLOT_SKIP_CHARGES = 2

export function clampPlotSkipCharges(value: number): number {
  if (!Number.isFinite(value)) return MAX_PLOT_SKIP_CHARGES
  return Math.max(0, Math.min(MAX_PLOT_SKIP_CHARGES, Math.floor(value)))
}

export const DEFAULT_SETTINGS: Settings = {
  textSpeed: 'normal',
  musicVolume: 0.55,
  sfxVolume: 0.7,
  muted: false,
  reduceMotion: false,
}

export const STORY_CHAPTERS: StoryChapterId[] = [
  'prologue',
  'chapter1',
  'chapter2',
  'chapter3',
  'chapter4',
  'chapter5',
  'chapter6',
]

export const DEFAULT_META: StoryMeta = {
  hasCompletedStory: false,
  seenChapters: {
    prologue: false,
    chapter1: false,
    chapter2: false,
    chapter3: false,
    chapter4: false,
    chapter5: false,
    chapter6: false,
  },
  endings: [],
  plotSkipCharges: MAX_PLOT_SKIP_CHARGES,
}

export function copyMeta(meta: StoryMeta): StoryMeta {
  return {
    hasCompletedStory: meta.hasCompletedStory,
    seenChapters: { ...meta.seenChapters },
    endings: [...meta.endings],
    plotSkipCharges: clampPlotSkipCharges(meta.plotSkipCharges),
  }
}

export const DEFAULT_FLAGS: StoryFlags = {
  goodwill: 0,
  mariaSaved: false,
  hasPistol: false,
  luciaReported: false,
  mariaFate: 'unknown',
  chapter4FiredBoth: false,
  chapter4H2First: false,
  chapter2ToldTruth: false,
  chapter3ToldTruth: false,
  chapter4LeafletHidden: false,
  chapter6Ending: null,
  alvaroFate: 'none',
  chapter6DoorOpened: false,
  fileHintSeen: false,
}

export type ChapterStart = 'chapter1' | 'chapter2' | 'chapter3' | 'chapter4' | 'chapter5' | 'chapter6'

const CHAPTER_RANK: Record<ChapterStart, number> = {
  chapter1: 1,
  chapter2: 2,
  chapter3: 3,
  chapter4: 4,
  chapter5: 5,
  chapter6: 6,
}

/**
 * 固定章节重玩时，只保留进入本章之前的选择。
 * 当前章节及之后的选择重新来过，避免把未来章节的旗标带进前文。
 */
export function flagsForChapterStart(start: ChapterStart, current: StoryFlags): StoryFlags {
  const rank = CHAPTER_RANK[start]
  const flags: StoryFlags = {
    ...DEFAULT_FLAGS,
    fileHintSeen: current.fileHintSeen === true,
  }

  if (rank >= 2) {
    if (current.mariaSaved || current.mariaFate === 'injured') {
      flags.mariaFate = 'injured'
      flags.mariaSaved = true
    } else if (current.mariaFate === 'killed') {
      flags.mariaFate = 'killed'
    }
  }
  if (rank >= 3) {
    flags.chapter2ToldTruth = current.chapter2ToldTruth === true
  }
  if (rank >= 4) {
    flags.chapter3ToldTruth = current.chapter3ToldTruth === true
    flags.hasPistol = current.hasPistol === true
  }
  if (rank >= 5) {
    flags.chapter4LeafletHidden = current.chapter4LeafletHidden === true
    flags.chapter4FiredBoth = current.chapter4FiredBoth === true
    flags.luciaReported = current.luciaReported === true
  }

  flags.goodwill =
    (flags.mariaSaved ? 1 : 0) +
    (flags.chapter2ToldTruth ? 1 : 0) +
    (flags.chapter3ToldTruth ? 1 : 0) +
    (flags.chapter4LeafletHidden ? 1 : 0)

  return flags
}

const CHECKPOINTS: Checkpoint[] = [
  'letter',
  'letter_done',
  'opening',
  'prologue_mission1',
  'prologue_after_mission1',
  'prologue_mission2',
  'prologue_after_mission2',
  'prologue_hospital_briefing',
  'prologue_hospital_mission',
  'prologue_night_intro',
  'freeroam',
  'hospital_ready',
  'newspaper',
  'completed',
  'chapter1',
  'chapter1_targets',
  'chapter1_mission2',
  'chapter1_mission3',
  'chapter1_paper',
  'chapter1_deviation',
  'chapter1_aftermath',
  'chapter1_flare',
  'chapter1_done',
  'chapter2',
  'chapter2_free',
  'chapter2_ship1',
  'chapter2_after1',
  'chapter2_ship2',
  'chapter2_distress',
  'chapter2_lucia',
  'chapter2_truth',
  'chapter2_cover',
  'chapter2_paper',
  'chapter2_done',
  'chapter3',
  'chapter3_wake',
  'chapter3_confrontation',
  'chapter3_execution',
  'chapter3_aftermath',
  'chapter3_pistol',
  'chapter3_day',
  'chapter3_truth',
  'chapter3_silence',
  'chapter3_paper',
  'chapter3_done',
  'chapter4',
  'chapter4_round1',
  'chapter4_after1',
  'chapter4_recon',
  'chapter4_report',
  'chapter4_choice',
  'chapter4_west',
  'chapter4_west_d4',
  'chapter4_west_report',
  'chapter4_west2',
  'chapter4_east',
  'chapter4_confirmed',
  'chapter4_tear_request',
  'chapter4_tear',
  'chapter4_tear_report',
  'chapter4_after',
  'chapter4_free',
  'chapter4_leaflet',
  'chapter4_done',
  'chapter5',
  'chapter5_briefing',
  'chapter5_opening',
  'chapter5_bore',
  'chapter5_cleaning',
  'chapter5_fortress',
  'chapter5_tunnel',
  'chapter5_counter',
  'chapter5_after_battery',
  'chapter5_free',
  'chapter5_done',
  'chapter6',
  'chapter6_night',
  'chapter6_command',
  'chapter6_door',
  'chapter6_uprising',
  'chapter6_judgment',
  'chapter6_alvaro_result',
  'chapter6_defense',
  'chapter6_solo_contact',
  'chapter6_last_stand',
  'chapter6_solo',
  'chapter6_solo_refusal',
  'chapter6_conflict',
  'chapter6_general',
  'chapter6_royal',
  'chapter6_royal_aftermath',
  'chapter6_uprising_aftermath',
  'chapter6_done',
]

const TEXT_SPEEDS: TextSpeed[] = ['slow', 'normal', 'fast']

export class SaveFormatError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SaveFormatError'
  }
}

export interface SaveInfo {
  exists: boolean
  byteSize: number
  savedAt: number
}

export interface SaveStore {
  load(): Promise<SaveData | null>
  save(data: SaveData): Promise<void>
  info(): Promise<SaveInfo>
}

export function createProgress(checkpoint: Checkpoint = 'letter'): Progress {
  return {
    checkpoint,
    flags: { ...DEFAULT_FLAGS },
    completed: checkpoint === 'completed',
    endings: [],
  }
}

export function createDefaultSave(meta: StoryMeta = DEFAULT_META): SaveData {
  return {
    schema: SAVE_SCHEMA,
    game: SAVE_GAME,
    settings: { ...DEFAULT_SETTINGS },
    progress: null,
    meta: copyMeta(meta),
    savedAt: Date.now(),
  }
}

export function createSaveWithProgress(checkpoint: Checkpoint): SaveData {
  return {
    schema: SAVE_SCHEMA,
    game: SAVE_GAME,
    settings: { ...DEFAULT_SETTINGS },
    progress: createProgress(checkpoint),
    meta: copyMeta(DEFAULT_META),
    savedAt: Date.now(),
  }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isCheckpoint = (value: unknown): value is Checkpoint =>
  typeof value === 'string' && CHECKPOINTS.includes(value as Checkpoint)

function normalizeSettings(input: unknown): Settings {
  if (!isObject(input)) return { ...DEFAULT_SETTINGS }
  const speed = TEXT_SPEEDS.includes(input.textSpeed as TextSpeed)
    ? (input.textSpeed as TextSpeed)
    : DEFAULT_SETTINGS.textSpeed
  const volume = (value: unknown, fallback: number) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
    return Math.min(1, Math.max(0, value))
  }
  return {
    textSpeed: speed,
    musicVolume: volume(input.musicVolume, DEFAULT_SETTINGS.musicVolume),
    sfxVolume: volume(input.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
    muted: input.muted === true,
    reduceMotion: input.reduceMotion === true,
  }
}

function normalizeReconDraft(input: unknown): ReconDraft | null {
  if (!isObject(input) || !isObject(input.plots) || !Array.isArray(input.points)) return null
  const plots: ReconDraft['plots'] = {}
  for (const [key, value] of Object.entries(input.plots)) {
    if (!isObject(value)) continue
    const post = value.post
    const kind = value.kind
    const amount = value.value
    if (post !== 'A' && post !== 'B' && post !== 'C') continue
    if (kind !== 'bearing' && kind !== 'distance') continue
    if (typeof amount !== 'number' || !Number.isFinite(amount)) continue
    plots[key] = { post, kind, value: amount }
  }
  const points = input.points
    .filter(isObject)
    .map((point) => {
      const x = point.x
      const y = point.y
      return typeof x === 'number' && Number.isFinite(x) && typeof y === 'number' && Number.isFinite(y)
        ? { x, y }
        : null
    })
    .filter((point): point is { x: number; y: number } => point !== null)
  return { plots, points }
}

function normalizeFlags(input: unknown): StoryFlags {
  if (!isObject(input)) return { ...DEFAULT_FLAGS }
  return {
    goodwill:
      typeof input.goodwill === 'number' && Number.isFinite(input.goodwill)
        ? Math.max(0, Math.floor(input.goodwill))
        : 0,
    mariaSaved: input.mariaSaved === true,
    hasPistol: input.hasPistol === true,
    luciaReported: input.luciaReported === true,
    mariaFate:
      input.mariaFate === 'injured' || input.mariaFate === 'killed'
        ? input.mariaFate
        : 'unknown',
    chapter4FiredBoth: input.chapter4FiredBoth === true,
    chapter4H2First: input.chapter4H2First === true,
    chapter2ToldTruth: input.chapter2ToldTruth === true,
    chapter3ToldTruth: input.chapter3ToldTruth === true,
    chapter4LeafletHidden: input.chapter4LeafletHidden === true,
    chapter6DoorOpened: input.chapter6DoorOpened === true,
    fileHintSeen: input.fileHintSeen === true,
    chapter6Ending:
      input.chapter6Ending === 'celebrated' ||
      input.chapter6Ending === 'conquered' ||
      input.chapter6Ending === 'uprising'
        ? input.chapter6Ending
        : null,
    alvaroFate:
      input.alvaroFate === 'bound' ||
      input.alvaroFate === 'dead' ||
      input.alvaroFate === 'witness' ||
      input.alvaroFate === 'retired' ||
      input.alvaroFate === 'promoted'
        ? input.alvaroFate
        : 'none',
  }
}

function normalizeEndings(input: unknown): EndingId[] {
  if (!Array.isArray(input)) return []
  return Array.from(
    new Set(
      input.filter(
        (item): item is EndingId =>
          item === 'celebrated' || item === 'conquered' || item === 'uprising',
      ),
    ),
  )
}

function inferMetaFromProgress(progress: Progress | null): StoryMeta {
  const meta = copyMeta(DEFAULT_META)
  if (!progress) return meta

  meta.endings = normalizeEndings([
    ...(progress.endings ?? []),
    ...(progress.flags.chapter6Ending ? [progress.flags.chapter6Ending] : []),
  ])

  const finished =
    progress.completed ||
    progress.checkpoint === 'completed' ||
    progress.checkpoint === 'chapter6_done' ||
    meta.endings.length > 0
  if (finished) {
    meta.hasCompletedStory = true
    for (const chapter of STORY_CHAPTERS) meta.seenChapters[chapter] = true
    return meta
  }

  const match = progress.checkpoint.match(/^chapter([1-6])(?:_|$)/)
  if (match) {
    const rank = Number(match[1])
    meta.seenChapters.prologue = true
    for (let index = 1; index < rank; index += 1) {
      meta.seenChapters[`chapter${index}` as StoryChapterId] = true
    }
    if (progress.checkpoint.endsWith('_done')) {
      meta.seenChapters[`chapter${rank}` as StoryChapterId] = true
    }
  }

  return meta
}

function normalizeMeta(input: unknown, progress: Progress | null): StoryMeta {
  const inferred = inferMetaFromProgress(progress)
  if (!isObject(input)) return inferred

  const meta = copyMeta(DEFAULT_META)
  meta.hasCompletedStory = input.hasCompletedStory === true || inferred.hasCompletedStory
  meta.plotSkipCharges =
    typeof input.plotSkipCharges === 'number'
      ? clampPlotSkipCharges(input.plotSkipCharges)
      : DEFAULT_META.plotSkipCharges
  meta.endings = normalizeEndings([
    ...normalizeEndings(input.endings),
    ...inferred.endings,
  ])

  if (isObject(input.seenChapters)) {
    for (const chapter of STORY_CHAPTERS) {
      if (input.seenChapters[chapter] === true) meta.seenChapters[chapter] = true
    }
  }
  for (const chapter of STORY_CHAPTERS) {
    if (inferred.seenChapters[chapter]) meta.seenChapters[chapter] = true
  }
  if (meta.hasCompletedStory) {
    for (const chapter of STORY_CHAPTERS) meta.seenChapters[chapter] = true
  }

  return meta
}

export function normalizeSave(input: unknown): SaveData {
  if (!isObject(input)) throw new SaveFormatError('存档格式无法识别')

  const schema = typeof input.schema === 'number' ? input.schema : 0
  if (schema > SAVE_SCHEMA) {
    throw new SaveFormatError(UI_COPY.saveVersionError)
  }
  if (schema < 1) throw new SaveFormatError('存档版本过旧，无法读取')

  if (input.game !== SAVE_GAME) throw new SaveFormatError('这不是《炮塔之下》的存档')

  let progress: Progress | null = null
  if (input.progress && isObject(input.progress)) {
    const checkpoint = isCheckpoint(input.progress.checkpoint)
      ? input.progress.checkpoint
      : 'opening'
    const endings = Array.isArray(input.progress.endings)
      ? input.progress.endings.filter(
          (item): item is 'celebrated' | 'conquered' | 'uprising' =>
            item === 'celebrated' || item === 'conquered' || item === 'uprising',
        )
      : []
    progress = {
      checkpoint,
      flags: normalizeFlags(input.progress.flags),
      completed: input.progress.completed === true || checkpoint === 'completed',
      endings,
      reconDraft: normalizeReconDraft(input.progress.reconDraft),
    }
  }

  return {
    schema: SAVE_SCHEMA,
    game: SAVE_GAME,
    settings: normalizeSettings(input.settings),
    progress,
    meta: normalizeMeta(input.meta, progress),
    savedAt:
      typeof input.savedAt === 'number' && Number.isFinite(input.savedAt)
        ? input.savedAt
        : Date.now(),
  }
}

export function serializeSave(save: SaveData): string {
  return JSON.stringify({ ...save, schema: SAVE_SCHEMA, savedAt: Date.now() })
}

export function parseSaveBytes(bytes: ArrayBuffer): SaveData {
  const text = new TextDecoder().decode(new Uint8Array(bytes))
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new SaveFormatError('存档内容不是有效的 JSON')
  }
  return normalizeSave(parsed)
}

export const checkpointLabels: Record<Checkpoint, string> = {
  letter: '征召信',
  letter_done: '前往铁巢',
  opening: '序章开始',
  prologue_mission1: '序章 · 第一次校射',
  prologue_after_mission1: '序章 · 第一次校射后',
  prologue_mission2: '序章 · 第二次校射',
  prologue_after_mission2: '序章 · 第二次校射后',
  prologue_hospital_briefing: '序章 · 医院任务简报',
  prologue_hospital_mission: '序章 · 医院任务',
  prologue_night_intro: '序章 · 夜间',
  freeroam: '自由活动',
  hospital_ready: '医院任务',
  newspaper: '当晚报纸',
  completed: '序章完成',
  chapter1: '第1章 · 圣安东',
  chapter1_targets: '第1章 · 三目标',
  chapter1_mission2: '第1章 · 第二目标',
  chapter1_mission3: '第1章 · 第三目标',
  chapter1_paper: '第1章 · 报纸',
  chapter1_deviation: '第1章 · 落点偏差',
  chapter1_aftermath: '第1章 · 战后',
  chapter1_flare: '第1章 · 广场照明弹',
  chapter1_done: '第1章完成',
  chapter2: '第2章 · 海峡',
  chapter2_free: '第2章 · 自由活动',
  chapter2_ship1: '第2章 · 第一艘船',
  chapter2_after1: '第2章 · 卡洛斯偏头痛',
  chapter2_ship2: '第2章 · 第二艘船',
  chapter2_distress: '第2章 · 求救信号',
  chapter2_lucia: '第2章 · 露西亚',
  chapter2_truth: '第2章 · 告诉真相',
  chapter2_cover: '第2章 · 隐瞒',
  chapter2_paper: '第2章 · 报纸',
  chapter2_done: '第2章完成',
  chapter3: '第3章 · 别离',
  chapter3_wake: '第3章 · 深夜',
  chapter3_confrontation: '第3章 · 对峙',
  chapter3_execution: '第3章 · 别离',
  chapter3_aftermath: '第3章 · 善后',
  chapter3_pistol: '第3章 · 手枪',
  chapter3_day: '第3章 · 第二天',
  chapter3_truth: '第3章 · 真相',
  chapter3_silence: '第3章 · 沉默',
  chapter3_paper: '第3章 · 报纸',
  chapter3_done: '第3章完成',
  chapter4: '第4章 · 装甲反冲击',
  chapter4_round1: '第4章 · 第一轮',
  chapter4_after1: '第4章 · 第二轮数据',
  chapter4_recon: '第4章 · 侦察标绘',
  chapter4_report: '第4章 · 报告上尉',
  chapter4_choice: '第4章 · 上尉命令',
  chapter4_west: '第4章 · 首发候选目标',
  chapter4_west_d4: '第4章 · 补打候选目标',
  chapter4_west_report: '第4章 · 观察哨报告',
  chapter4_west2: '第4章 · 候选目标二',
  chapter4_east: '第4章 · 催泪弹',
  chapter4_confirmed: '第4章 · 城东目标',
  chapter4_tear_request: '第4章 · 友军求援',
  chapter4_tear: '第4章 · 建筑区',
  chapter4_tear_report: '第4章 · 敌军投降',
  chapter4_after: '第4章 · 战后',
  chapter4_free: '第4章 · 自由活动',
  chapter4_leaflet: '第4章 · 传单',
  chapter4_done: '第4章完成',
  chapter5: '第5章 · 攻坚',
  chapter5_briefing: '第5章 · 简报',
  chapter5_opening: '第5章 · 两发偏弹',
  chapter5_bore: '第5章 · 炮膛检查',
  chapter5_cleaning: '第5章 · 清膛',
  chapter5_fortress: '第5章 · 堡垒',
  chapter5_tunnel: '第5章 · 地道',
  chapter5_counter: '第5章 · 反冲锋',
  chapter5_after_battery: '第5章 · 炮击之后',
  chapter5_free: '第5章 · 自由活动',
  chapter5_done: '第5章完成',
  chapter6: '第6章 · 最后一夜',
  chapter6_night: '第6章 · 露西亚摊牌',
  chapter6_command: '第6章 · 总攻命令',
  chapter6_door: '第6章 · 侧门',
  chapter6_uprising: '第6章 · 控制铁巢',
  chapter6_judgment: '第6章 · 审判',
  chapter6_alvaro_result: '第6章 · 审判结果',
  chapter6_defense: '第6章 · 铁巢防守',
  chapter6_solo_contact: '第6章 · 单人接触',
  chapter6_last_stand: '第6章 · 最后三炮',
  chapter6_solo: '第6章 · 单人起义',
  chapter6_solo_refusal: '第6章 · 拒绝命令',
  chapter6_conflict: '第6章 · 命令冲突',
  chapter6_general: '第6章 · 最后炮击',
  chapter6_royal: '第6章 · 白色炮弹',
  chapter6_royal_aftermath: '第6章 · 归顺前夜',
  chapter6_uprising_aftermath: '第6章 · 起义之后',
  chapter6_done: '第6章完成',
}

export function checkpointLabel(checkpoint: Checkpoint): string {
  return checkpointLabels[checkpoint] ?? '序章'
}

export function formatSavedAt(timestamp: number): string {
  if (!timestamp) return ''
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp))
  } catch {
    return ''
  }
}

export type SaveErrorCode = 'NOT_LOGGED_IN' | 'FAILED' | 'UNKNOWN'

interface SdkErrorLike {
  code?: string
  message?: string
}

export function toSaveError(error: unknown): { code: SaveErrorCode; message: string } {
  const value = error as SdkErrorLike | null
  const code = value?.code === 'NOT_LOGGED_IN' ? 'NOT_LOGGED_IN' : value?.code ? 'FAILED' : 'UNKNOWN'
  return {
    code,
    message: value?.message || '存档操作失败',
  }
}

export class LumimakerSaveStore implements SaveStore {
  async load(): Promise<SaveData | null> {
    const bytes = await sdk.readSave()
    if (!bytes) return null
    return parseSaveBytes(bytes)
  }

  async save(data: SaveData): Promise<void> {
    await sdk.writeSave(serializeSave(data))
  }

  async info(): Promise<SaveInfo> {
    const info = await sdk.getSaveInfo()
    return {
      exists: info.exists,
      byteSize: info.byteSize,
      savedAt: info.savedAt,
    }
  }
}

interface NativeSaveRecord {
  data: string
  savedAt: number
}

function parseNativeRecord(value: string): NativeSaveRecord | null {
  if (!value) return null
  try {
    const parsed: unknown = JSON.parse(value)
    if (!isObject(parsed) || typeof parsed.data !== 'string' || typeof parsed.savedAt !== 'number') return null
    return { data: parsed.data, savedAt: parsed.savedAt }
  } catch {
    return null
  }
}

/** 爱奇艺端内存档：复用原本地存档键与记录格式，保证从浏览器/低版本升级时可读旧档。 */
export class IqiyiSaveStore implements SaveStore {
  async load(): Promise<SaveData | null> {
    const { value } = await iqiyiStorageGet(IQIYI_SAVE_KEY)
    const record = parseNativeRecord(value)
    if (!record) return null
    return parseSaveBytes(base64ToBytes(record.data).buffer as ArrayBuffer)
  }

  async save(data: SaveData): Promise<void> {
    const bytes = new TextEncoder().encode(serializeSave(data))
    await iqiyiStorageSet(
      IQIYI_SAVE_KEY,
      JSON.stringify({ data: bytesToBase64(bytes), savedAt: Date.now() }),
    )
  }

  async info(): Promise<SaveInfo> {
    const { value } = await iqiyiStorageGet(IQIYI_SAVE_KEY)
    const record = parseNativeRecord(value)
    if (!record) return { exists: false, byteSize: 0, savedAt: 0 }
    let byteSize = 0
    try {
      byteSize = base64ToBytes(record.data).byteLength
    } catch {
      byteSize = record.data.length
    }
    return { exists: true, byteSize, savedAt: record.savedAt }
  }
}

export function createPlatformSaveStore(): SaveStore {
  return isIqiyiEnvironment() ? new IqiyiSaveStore() : new LumimakerSaveStore()
}

export interface ExportPayload {
  format: 'beneath-the-turret-save'
  schema: number
  exportedAt: string
  data: SaveData
}

export function buildExportPayload(save: SaveData): ExportPayload {
  return {
    format: 'beneath-the-turret-save',
    schema: SAVE_SCHEMA,
    exportedAt: new Date().toISOString(),
    data: normalizeSave(save),
  }
}

export function serializeExport(save: SaveData): string {
  return JSON.stringify(buildExportPayload(save), null, 2)
}

export function parseImport(text: string): SaveData {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new SaveFormatError('导入内容不是有效的 JSON')
  }

  if (isObject(parsed) && parsed.format === 'beneath-the-turret-save') {
    return normalizeSave(parsed.data)
  }
  return normalizeSave(parsed)
}

const bytesToBase64 = (bytes: Uint8Array): string => {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

const base64ToBytes = (code: string): Uint8Array => {
  const binary = atob(code)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function encodeSaveCode(save: SaveData): string {
  const json = serializeExport(save)
  const bytes = new TextEncoder().encode(json)
  return bytesToBase64(bytes)
}

export function decodeSaveCode(code: string): SaveData {
  const cleaned = code.replace(/\s+/g, '')
  if (!cleaned) throw new SaveFormatError('存档码为空')
  try {
    const bytes = base64ToBytes(cleaned)
    const text = new TextDecoder().decode(bytes)
    return parseImport(text)
  } catch (error) {
    if (error instanceof SaveFormatError) throw error
    throw new SaveFormatError('存档码无法解码')
  }
}

export function downloadSaveFile(save: SaveData): void {
  const text = serializeExport(save)
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `炮塔之下-存档-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function readSaveFile(file: File): Promise<SaveData> {
  const text = await file.text()
  return parseImport(text)
}
