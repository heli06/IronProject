import type { SpeakerId } from '../game/types'
import adrianPortrait from '../../assets/images/char-adrian.webp'
import alvaroPortrait from '../../assets/images/standee-v2/char-alvaro.webp'
import carlosPortrait from '../../assets/images/standee-v2/char-carlos.webp'
import luciaPortrait from '../../assets/images/standee-v2/char-lucia.webp'
import emilioPortrait from '../../assets/images/standee-v2/char-emilio.webp'

export interface Character {
  id: SpeakerId
  name: string
  shortName: string
  role: string
  color: string
  portrait?: string
}

export const CHARACTERS: Record<SpeakerId, Character> = {
  narrator: {
    id: 'narrator',
    name: '',
    shortName: '',
    role: '',
    color: '#9a8f7a',
  },
  player: {
    id: 'player',
    name: '阿德里安·维拉',
    shortName: '阿德里安',
    role: '标绘手',
    color: '#d6c7a5',
    portrait: adrianPortrait,
  },
  unknown: {
    id: 'unknown',
    name: '？？？',
    shortName: '？？？',
    role: '',
    color: '#8a8172',
  },
  alvaro: {
    id: 'alvaro',
    name: '阿尔瓦罗·德·拉·塞尔纳',
    shortName: '中尉',
    role: '炮长',
    color: '#c79a5a',
    portrait: alvaroPortrait,
  },
  carlos: {
    id: 'carlos',
    name: '卡洛斯·鲁伊斯',
    shortName: '卡洛斯',
    role: '装填手',
    color: '#c47a4e',
    portrait: carlosPortrait,
  },
  lucia: {
    id: 'lucia',
    name: '露西亚·费尔南德斯',
    shortName: '露西亚',
    role: '陆军部军需处',
    color: '#7f9b8a',
    portrait: luciaPortrait,
  },
  emilio: {
    id: 'emilio',
    name: '埃米利奥',
    shortName: '埃米利奥',
    role: '通讯兵',
    color: '#7d8fa5',
    portrait: emilioPortrait,
  },
  loader: {
    id: 'loader',
    name: '新装填手',
    shortName: '新装填手',
    role: '装填手',
    color: '#9a8a6d',
  },
  thomas: {
    id: 'thomas',
    name: '托马斯',
    shortName: '托马斯',
    role: '前线观察员',
    color: '#8d9b86',
  },
  general: {
    id: 'general',
    name: '电话里的声音',
    shortName: '电话',
    role: '',
    color: '#a56b5d',
  },
}

export const CREW_ORDER: SpeakerId[] = ['alvaro', 'carlos', 'lucia', 'emilio']
