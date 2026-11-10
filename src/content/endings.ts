import type { EndingId, StoryFlags } from '../game/types'

export interface EndingMeta {
  id: EndingId
  kicker: string
  title: string
  subtitle: string
  date: string
  summary: string
}

export const ENDING_META: Record<EndingId, EndingMeta> = {
  celebrated: {
    id: 'celebrated',
    kicker: 'ENDING 01 / CELEBRATED CITY',
    title: '欢庆之城',
    subtitle: '阿尔塔米拉和平投降',
    date: '王历四十七年 · 十月七日',
    summary: '城市保住了，但战争留下的伤痕不会因此消失。',
  },
  conquered: {
    id: 'conquered',
    kicker: 'ENDING 02 / CONQUERED CITY',
    title: '被征服之城',
    subtitle: '首府几乎被抹平',
    date: '王历四十七年 · 十月七日',
    summary: '你服从了命令，城市没了，将军赢了。',
  },
  uprising: {
    id: 'uprising',
    kicker: 'ENDING 03 / UPRISING',
    title: '起义',
    subtitle: '铁巢拒绝执行最终命令',
    date: '王历四十七年 · 十月七日',
    summary: '铁巢没有回北陆。炮管朝北，不再朝南。',
  },
}

export interface EndingData extends EndingMeta {
  paragraphs: string[]
  newspaperHeadline: string
  newspaperParagraphs: string[]
  fates: string[]
}

const mariaFate = (flags: StoryFlags): string => {
  if (flags.mariaSaved || flags.mariaFate === 'injured') {
    return '玛丽亚·鲁伊斯在圣安东的临时安置点活了下来，战后被利伯塔方面转移。'
  }
  if (flags.mariaFate === 'killed') {
    return '玛丽亚·鲁伊斯在圣安东的炮击中死亡。卡洛斯的墓前没有等来他的妹妹。'
  }
  return '玛丽亚·鲁伊斯的下落没有记录。'
}

const luciaFate = (flags: StoryFlags, uprising: boolean): string => {
  if (flags.luciaReported) {
    return '露西亚被调离铁巢，战后在后方军需处工作。'
  }
  if (uprising) {
    return '露西亚留在铁巢，战后成为利伯塔炮兵训练单位的联络员。'
  }
  return '露西亚在战后离开了军需处，没有人知道她去了哪里。'
}

const alvaroFate = (flags: StoryFlags, id: EndingId): string => {
  if (id === 'celebrated') {
    return '阿尔瓦罗因不服从将军的最终命令，被强制退役。'
  }
  if (id === 'conquered') {
    return '阿尔瓦罗继续在军中服役，并因执行总攻命令升官。他仍然喝咖啡，只是不再提起卡洛斯。'
  }
  switch (flags.alvaroFate) {
    case 'bound':
      return '阿尔瓦罗被起义者关押，战后受审，判处长期监禁。'
    case 'dead':
      return '阿尔瓦罗死在铁巢控制室。'
    case 'witness':
      return '阿尔瓦罗以起义方证人的身份出席战后听证。'
    default:
      return '阿尔瓦罗的下落没有记录。'
  }
}

const thomasFatherFate = (id: EndingId): string => {
  if (id === 'conquered') {
    return '阿尔塔米拉小学在炮击中完全损毁。老校长的生死没有见报。'
  }
  return '阿尔塔米拉小学老校长在临时校舍恢复授课。'
}

const kaganFate = (id: EndingId): string => {
  if (id === 'celebrated') {
    return '卡冈帝国暂停向西推进，观望阿尔登的政局变化。'
  }
  if (id === 'conquered') {
    return '卡冈帝国与阿尔登因利伯塔地盘瓜分问题开始两军对峙。'
  }
  return '卡冈帝国没有立即撤军，但停止了进攻，等待停战协议。'
}

const thomasFate = (id: EndingId): string => {
  if (id === 'conquered') {
    return '托马斯的观察哨被炮火覆盖，情况不明。埃米利奥保留了他最后一份没有署名的报告。'
  }
  return '托马斯的观察哨被炮火覆盖，情况不明。埃米利奥把他最后一份报告和卡洛斯的请假申请放在一起。'
}

const civilianFate = (flags: StoryFlags): string => {
  return flags.chapter4FiredBoth
    ? '圣安东城西的平民伤亡报道被军方压了下去，没有人为此负责。'
    : '圣安东城西的伤亡没有被写进胜利公报，但也没有被彻底抹去。'
}

export function buildEnding(id: EndingId, flags: StoryFlags): EndingData {
  const meta = ENDING_META[id]
  const uprising = id === 'uprising'

  if (id === 'celebrated') {
    return {
      ...meta,
      paragraphs: [
        '阿尔塔米拉没有在总攻中被摧毁。王室军事监察处的命令赶在十二点前生效，铁巢只向指定位置发射了一发催泪弹。',
        '城市和平投降。国王重新掌控最高统帅部，蒙特罗将军失势。战争在最后一刻停住了，但没有变成一场干净的胜利。',
        '阿德里安没有再回北陆。他在阿尔塔米拉城外停留了很久，直到那座城市重新有了炊烟。',
      ],
      newspaperHeadline: '阿尔塔米拉和平投降，国王陛下重新掌控局势',
      newspaperParagraphs: [
        '利伯塔首府阿尔塔米拉昨日和平投降。王室军事监察处表示，铁巢炮组拒绝执行最高统帅部的最终炮击命令，避免了城区遭到毁灭性打击。',
        '国王陛下已重新接管最高统帅部。蒙特罗将军的政治前途未卜。停战协议预计将于近日生效。',
        '角落简讯：阿尔塔米拉小学老校长在临时校舍恢复授课。',
      ],
      fates: [
        alvaroFate(flags, id),
        mariaFate(flags),
        luciaFate(flags, false),
        thomasFatherFate(id),
        thomasFate(id),
        kaganFate(id),
        civilianFate(flags),
      ],
    }
  }

  if (id === 'conquered') {
    return {
      ...meta,
      paragraphs: [
        '铁巢执行了最高统帅部的命令。十处建筑群在总攻中被逐一摧毁，主干道被瓦砾封死。',
        '阿尔塔米拉几乎被抹平。将军发来贺电，称“平民伤亡保持在最低限度”。没有人知道这个数字是怎么算出来的。',
        '阿德里安活了下来。他仍然在铁巢上，仍然负责标绘，仍然在每天早晨听见炮管冷却的声音。',
      ],
      newspaperHeadline: '首府被攻占，蒙特罗将军称伤亡“保持在最低限度”',
      newspaperParagraphs: [
        '我军昨日攻占利伯塔首府阿尔塔米拉。铁巢炮组对城区建筑群实施破坏射击，为地面部队打开进攻通道。',
        '奥克塔维奥·蒙特罗将军向参战部队发来贺电，称此次行动“以最小代价结束了战争”。军方未公布平民伤亡数字。',
        '角落简讯：阿尔塔米拉小学在炮击中完全损毁。',
      ],
      fates: [
        alvaroFate(flags, id),
        mariaFate(flags),
        luciaFate(flags, false),
        thomasFatherFate(id),
        thomasFate(id),
        kaganFate(id),
        civilianFate(flags),
      ],
    }
  }

  return {
    ...meta,
    paragraphs: [
      '三发催泪弹落进将军指挥所。利伯塔特种小队趁乱突入，将蒙特罗将军从指挥所里拖了出来。',
      '王国军炮兵阵地停止开火。步兵单位开始后撤。国王陛下随后发布诏令，宣布停止一切军事行动，大军撤回北陆。',
      '铁巢没有回北陆。它被编入利伯塔的炮兵训练单位，停在首府外围的一片空地上。炮管朝北，不再朝南。',
      '你成为铁巢的炮长。将军被关在利伯塔的战俘营里，据看守说，他每天都在写回忆录，标题是《我的统一战争》。没有人看。',
    ],
    newspaperHeadline: '蒙特罗将军被俘，国王陛下宣布停战',
    newspaperParagraphs: [
      '奥克塔维奥·蒙特罗将军昨日在首府外围指挥所遭炮击后被利伯塔方面俘获。国王陛下随后发布诏令，宣布停止一切军事行动，大军撤回北陆。',
      '诏令称，将军“未经王室授权擅自扩大战事”，其行为“违背了国王陛下的意愿”。国王陛下已重新接管最高统帅部。停战协议预计将于近日生效。',
      '角落简讯：铁巢炮组去向不明。军方称该单位在首府外围战斗中“失联”，未透露更多细节。',
      '角落简讯：阿尔塔米拉小学老校长在临时校舍恢复授课。',
    ],
    fates: [
      alvaroFate(flags, id),
      mariaFate(flags),
      luciaFate(flags, true),
      thomasFatherFate(id),
      thomasFate(id),
      kaganFate(id),
      civilianFate(flags),
    ],
  }
}
