export type TextSpeed = 'slow' | 'normal' | 'fast'

export type Checkpoint =
  | 'letter'
  | 'letter_done'
  | 'opening'
  | 'freeroam'
  | 'hospital_ready'
  | 'newspaper'
  | 'completed'
  | 'chapter1'
  | 'chapter1_targets'
  | 'chapter1_deviation'
  | 'chapter1_aftermath'
  | 'chapter1_flare'
  | 'chapter1_done'
  | 'chapter2'
  | 'chapter2_free'
  | 'chapter2_ship1'
  | 'chapter2_after1'
  | 'chapter2_ship2'
  | 'chapter2_distress'
  | 'chapter2_lucia'
  | 'chapter2_done'
  | 'chapter3'
  | 'chapter3_wake'
  | 'chapter3_confrontation'
  | 'chapter3_execution'
  | 'chapter3_aftermath'
  | 'chapter3_pistol'
  | 'chapter3_day'
  | 'chapter3_paper'
  | 'chapter3_done'
  | 'chapter4'
  | 'chapter4_round1'
  | 'chapter4_after1'
  | 'chapter4_recon'
  | 'chapter4_report'
  | 'chapter4_choice'
  | 'chapter4_west'
  | 'chapter4_east'
  | 'chapter4_confirmed'
  | 'chapter4_tear_request'
  | 'chapter4_tear'
  | 'chapter4_tear_report'
  | 'chapter4_after'
  | 'chapter4_free'
  | 'chapter4_leaflet'
  | 'chapter4_done'
  | 'chapter5'
  | 'chapter5_briefing'
  | 'chapter5_opening'
  | 'chapter5_bore'
  | 'chapter5_cleaning'
  | 'chapter5_fortress'
  | 'chapter5_tunnel'
  | 'chapter5_counter'
  | 'chapter5_free'
  | 'chapter5_done'
  | 'chapter6'
  | 'chapter6_night'
  | 'chapter6_command'
  | 'chapter6_door'
  | 'chapter6_uprising'
  | 'chapter6_judgment'
  | 'chapter6_last_stand'
  | 'chapter6_solo'
  | 'chapter6_solo_refusal'
  | 'chapter6_conflict'
  | 'chapter6_general'
  | 'chapter6_royal'
  | 'chapter6_royal_aftermath'
  | 'chapter6_uprising_aftermath'
  | 'chapter6_done'

export interface Settings {
  textSpeed: TextSpeed
  musicVolume: number
  sfxVolume: number
  muted: boolean
  reduceMotion: boolean
}

export type EndingId = 'celebrated' | 'conquered' | 'uprising'

export type AlvaroFate = 'none' | 'bound' | 'dead' | 'witness' | 'retired' | 'promoted'

export interface StoryFlags {
  goodwill: number
  mariaSaved: boolean
  hasPistol: boolean
  luciaReported: boolean
  mariaFate: 'unknown' | 'injured' | 'killed'
  chapter4FiredBoth: boolean
  chapter2ToldTruth?: boolean
  chapter3ToldTruth?: boolean
  chapter4LeafletHidden?: boolean
  chapter6Ending?: EndingId | null
  alvaroFate?: AlvaroFate
  fileHintSeen?: boolean
}

export interface Progress {
  checkpoint: Checkpoint
  flags: StoryFlags
  completed: boolean
  endings?: EndingId[]
}

export interface SaveData {
  schema: number
  game: 'beneath-the-turret'
  settings: Settings
  progress: Progress | null
  savedAt: number
}

export type SceneId =
  | 'title'
  | 'letter'
  | 'cinematic'
  | 'prologue'
  | 'chapter1'
  | 'chapter2'
  | 'chapter3'
  | 'chapter4'
  | 'chapter5'
  | 'chapter6'
  | 'ending'

export type SpeakerId =
  | 'narrator'
  | 'player'
  | 'unknown'
  | 'alvaro'
  | 'carlos'
  | 'lucia'
  | 'emilio'
  | 'loader'
  | 'thomas'
  | 'general'

export type LineVariant = 'normal' | 'radio' | 'narration' | 'shout'

export interface ScriptLine {
  speaker: SpeakerId
  text: string
  variant?: LineVariant
  /** 第一段过场里，念到这一句时才亮起炮塔内部 */
  revealStage?: boolean
}

export interface Script {
  id: string
  lines: ScriptLine[]
}
