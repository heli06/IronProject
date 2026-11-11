import bgmBattle from '../../assets/bgm/战争序幕.mp3'
import bgmCity from '../../assets/bgm/灰暗的城市.mp3'
import bgmDepot from '../../assets/bgm/废旧仓库.mp3'
import bgmKaganFolk from '../../assets/bgm/卡冈民谣.mp3'
import bgmNight from '../../assets/bgm/暗夜潜行.mp3'
import bgmSad from '../../assets/bgm/沉重的忧伤.mp3'
import bgmSea from '../../assets/bgm/海峡微风.mp3'

import seBlast from '../../assets/se/强力爆破声.mp3'
import seCabinet from '../../assets/se/打开档案柜.mp3'
import seCannon from '../../assets/se/大炮开火.mp3'
import seClick from '../../assets/se/机械点击音.mp3'
import seButton from '../../assets/se/机械按钮声.mp3'
import seDial from '../../assets/se/转盘电话拨号声.mp3'
import seDoor from '../../assets/se/厚重铁门上锁.mp3'
import seGunshot from '../../assets/se/枪声.mp3'
import seHangup from '../../assets/se/放下电话声.mp3'
import seHum from '../../assets/se/深沉能量音.mp3'
import seLamp from '../../assets/se/聚光灯开灯.mp3'
import sePapers from '../../assets/se/翻找东西声.mp3'
import seCrumple from '../../assets/se/揉搓纸张声.mp3'
import sePour from '../../assets/se/倒水声.mp3'
import seStatic from '../../assets/se/电波杂音.mp3'
import seSteps from '../../assets/se/石阶脚步声.mp3'
import seTelegraph from '../../assets/se/电报机接收声.mp3'
import seWind from '../../assets/se/幽灵般的风声.mp3'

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
