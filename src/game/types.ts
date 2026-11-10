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

export interface Settings {
  textSpeed: TextSpeed
  musicVolume: number
  sfxVolume: number
  muted: boolean
  reduceMotion: boolean
}

export interface StoryFlags {
  goodwill: number
  mariaSaved: boolean
  hasPistol: boolean
  luciaReported: boolean
  mariaFate: 'unknown' | 'injured' | 'killed'
}

export interface Progress {
  checkpoint: Checkpoint
  flags: StoryFlags
  completed: boolean
}

export interface SaveData {
  schema: number
  game: 'beneath-the-turret'
  settings: Settings
  progress: Progress | null
  savedAt: number
}

export type SceneId = 'title' | 'letter' | 'cinematic' | 'prologue' | 'chapter1' | 'chapter2' | 'chapter3' | 'ending'

export type SpeakerId =
  | 'narrator'
  | 'player'
  | 'unknown'
  | 'alvaro'
  | 'carlos'
  | 'lucia'
  | 'emilio'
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
