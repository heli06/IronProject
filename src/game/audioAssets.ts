import type { StoryChapterId } from './types'

// 文件名使用 ASCII slug，中文曲名与来源保留在 CREDITS.md / 关于页。
import bgmBattle from '../../assets/bgm/bgm-battle.mp3'
import bgmCity from '../../assets/bgm/bgm-city.mp3'
import bgmDepot from '../../assets/bgm/bgm-depot.mp3'
import bgmKaganFolk from '../../assets/bgm/bgm-kagan-folk.mp3'
import bgmNight from '../../assets/bgm/bgm-night.mp3'
import bgmSad from '../../assets/bgm/bgm-sad.mp3'
import bgmSea from '../../assets/bgm/bgm-sea.mp3'

import seBlast from '../../assets/se/se-blast.mp3'
import seButton from '../../assets/se/se-button.mp3'
import seCabinet from '../../assets/se/se-cabinet.mp3'
import seCannon from '../../assets/se/se-cannon.mp3'
import seClick from '../../assets/se/se-click.mp3'
import seCrumple from '../../assets/se/se-crumple.mp3'
import seDial from '../../assets/se/se-dial.mp3'
import seDoor from '../../assets/se/se-door.mp3'
import seGunshot from '../../assets/se/se-gunshot.mp3'
import seHangup from '../../assets/se/se-hangup.mp3'
import seHum from '../../assets/se/se-hum.mp3'
import seLamp from '../../assets/se/se-lamp.mp3'
import sePapers from '../../assets/se/se-papers.mp3'
import sePour from '../../assets/se/se-pour.mp3'
import seStatic from '../../assets/se/se-static.mp3'
import seSteps from '../../assets/se/se-steps.mp3'
import seTelegraph from '../../assets/se/se-telegraph.mp3'
import seWind from '../../assets/se/se-wind.mp3'

export const BGM_TRACKS = {
  battle: bgmBattle,
  city: bgmCity,
  depot: bgmDepot,
  kaganFolk: bgmKaganFolk,
  night: bgmNight,
  sad: bgmSad,
  sea: bgmSea,
} as const

export const SFX_TRACKS = {
  blast: seBlast,
  cabinet: seCabinet,
  cannon: seCannon,
  click: seClick,
  button: seButton,
  dial: seDial,
  door: seDoor,
  gunshot: seGunshot,
  hangup: seHangup,
  hum: seHum,
  lamp: seLamp,
  papers: sePapers,
  crumple: seCrumple,
  pour: sePour,
  static: seStatic,
  steps: seSteps,
  telegraph: seTelegraph,
  wind: seWind,
} as const

export type BgmKey = keyof typeof BGM_TRACKS
export type SfxKey = keyof typeof SFX_TRACKS
export type AmbienceKey = 'hum' | 'wind'

export const COMMON_SFX: SfxKey[] = ['papers', 'static', 'cannon', 'blast']

export const CHAPTER_SFX: Record<StoryChapterId, SfxKey[]> = {
  prologue: ['door', 'lamp', 'telegraph', 'dial', 'hangup'],
  chapter1: [],
  chapter2: [],
  chapter3: ['gunshot'],
  chapter4: [],
  chapter5: [],
  chapter6: ['gunshot'],
}
