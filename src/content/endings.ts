import type { EndingId, StoryFlags } from '../game/types'
import type { NewspaperData } from './newspapers'
import pressKing from '../../assets/images/press-king.webp'
import pressIronNest from '../../assets/images/press-iron-nest.webp'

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
    kicker: 'ENDING 01 / SUBMITTED CITY',
    title: '归顺之城',
    subtitle: '首府归顺王室，蒙特罗将军被解职',
    date: '王历四十七年 · 十月七日',
    summary: '城市未受重大破坏，国王重新掌控最高统帅部，但战争留下的账还没有算清。',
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
  newspaper: NewspaperData
  fates: string[]
}

const endingNewspaper = (id: EndingId): NewspaperData => {
  if (id === 'celebrated') {
    return {
      id: 'endingCelebrated',
      masthead: '阿尔登日报',
      edition: '战后版 · 第 1 号',
      date: '王历四十七年 十月 七日',
      headline: '首府归顺王室，蒙特罗将军被解职',
      deck: '守军在王室军事监察处协调下开城，铁巢只向守军指挥所发射了一发催泪弹。',
      photo: pressKing,
      stamp: '战后版',
      credit: '王室公报 · 战后版',
      footer: '本报由阿尔塔米拉临时印刷所承印。停战后的消息以王室公报为准。',
      blocks: [
        {
          kind: 'lead',
          paragraphs: [
            '昨日，首府守军在王室军事监察处的协调下打开城门，向国王陛下任命的代表投降。此前，铁巢炮组向利伯塔守军指挥所发射催泪弹。守军受到震动后最终选择投降。国王陛下随后发布诏令，召蒙特罗将军回国述职；数周后，他被解除前线指挥权。首府城区未受重大破坏。国王陛下已返回首都，亲自主持最高统帅部事务。',
          ],
        },
        {
          kind: 'body',
          title: '国王返回首都',
          paragraphs: [
            '国王陛下已返回首都，并亲自主持最高统帅部事务。蒙特罗将军被召回国述职，随后被解除前线指挥权。军方没有说明具体原因。',
            '首府城区的战斗已经停止。王室军事监察处表示，守军放下武器后，城内平民和投降人员都得到了安置。',
          ],
        },
        {
          kind: 'body',
          title: '卡冈帝国暂停西进',
          paragraphs: [
            '卡冈帝国昨日暂停向西推进，未就停战协议作出正式回应。军事观察家认为，卡冈正在观望阿尔登国内的政局变化。',
          ],
        },
        {
          kind: 'brief',
          title: '阿尔塔米拉小学恢复授课',
          paragraphs: [
            '阿尔塔米拉小学老校长在临时校舍恢复授课。校舍屋顶仍有破损，但学生已经回到课堂。',
          ],
        },
        {
          kind: 'brief',
          title: '铁巢炮组炮长被强制退役',
          paragraphs: [
            '铁巢炮组炮长阿尔瓦罗·德·拉·塞尔纳因不服从蒙特罗将军的最终命令，被强制退役。军方未作说明。',
          ],
        },
        {
          kind: 'brief',
          paragraphs: [
            '圣安东城西的伤亡报告仍未公开发布。军方称相关记录正在整理。',
          ],
        },
      ],
    }
  }

  if (id === 'conquered') {
    return {
      id: 'endingConquered',
      masthead: '阿尔登日报',
      edition: '战后版 · 第 1 号',
      date: '王历四十七年 十月 七日',
      headline: '首府被攻占，蒙特罗将军称伤亡“保持在最低限度”',
      deck: '铁巢炮组对城区建筑群实施破坏射击，主干道被瓦砾封死。',
      photo: pressIronNest,
      stamp: '战后版',
      credit: '最高统帅部核准 · 战后版',
      footer: '本报由前线印刷所承印。战后统计以军方发布为准。',
      blocks: [
        {
          kind: 'lead',
          paragraphs: [
            '我军昨日攻占利伯塔首府阿尔塔米拉。铁巢炮组对城区建筑群实施破坏射击，为地面部队打开进攻通道。',
          ],
        },
        {
          kind: 'body',
          title: '总攻持续了整夜',
          paragraphs: [
            '总攻从午夜开始，持续了数小时。城区多处建筑倒塌，主干道被瓦砾封死。军方称，地面部队已控制主要路口。',
            '奥克塔维奥·蒙特罗将军向参战部队发来贺电，称此次行动“以最小代价结束了战争”。军方未公布平民伤亡数字。',
          ],
        },
        {
          kind: 'body',
          title: '卡冈与阿尔登就利伯塔地盘开始对峙',
          paragraphs: [
            '卡冈帝国军队已进入利伯塔东部，与阿尔登军队在首府外围形成对峙。双方都称自己有权接管利伯塔的行政区域，谈判尚未开始。',
          ],
        },
        {
          kind: 'brief',
          title: '阿尔塔米拉小学在炮击中完全损毁',
          paragraphs: [
            '阿尔塔米拉小学在炮击中完全损毁。校舍原址只剩下一段矮墙，老校长的生死没有见报。',
          ],
        },
        {
          kind: 'brief',
          paragraphs: [
            '铁巢炮组没有接受采访。军方称该单位将继续执行后续任务。',
          ],
        },
      ],
    }
  }

  return {
    id: 'endingUprising',
    masthead: '阿尔登日报',
    edition: '战后版 · 第 1 号',
    date: '王历四十七年 十月 七日',
    headline: '蒙特罗将军被俘，国王陛下宣布停战',
    deck: '利伯塔突击小队突入指挥所，铁巢炮组拒绝执行最终命令。',
    photo: pressKing,
    stamp: '战后版',
    credit: '王室公报 · 战后版',
    footer: '本报由阿尔塔米拉临时印刷所承印。停战后的消息以王室公报为准。',
    blocks: [
      {
        kind: 'lead',
        paragraphs: [
          '奥克塔维奥·蒙特罗将军昨日在首府外围指挥所遭炮击后被利伯塔方面俘获。国王陛下随后发布诏令，宣布停止一切军事行动，大军撤回北陆。',
        ],
      },
      {
        kind: 'body',
        title: '国王重新接管最高统帅部',
        paragraphs: [
          '诏令称，将军“未经王室授权擅自扩大战事”，其行为“违背了国王陛下的意愿”。国王陛下已重新接管最高统帅部。停战协议预计将于近日生效。',
          '利伯塔方面表示，将按国际惯例对待被俘人员。',
        ],
      },
      {
        kind: 'body',
        title: '铁巢炮组去向不明',
        paragraphs: [
          '军方称铁巢炮组在首府外围战斗中“失联”，未透露更多细节。有消息称，该单位已被利伯塔方面编入炮兵训练单位。',
        ],
      },
      {
        kind: 'brief',
        title: '阿尔塔米拉小学恢复授课',
        paragraphs: [
          '阿尔塔米拉小学老校长在临时校舍恢复授课。校舍屋顶仍有破损，但学生已经回到课堂。',
        ],
      },
      {
        kind: 'brief',
        paragraphs: [
          '卡冈帝国没有立即撤军，但停止了进攻，等待停战协议的具体条款。',
        ],
      },
    ],
  }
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
    return '露西亚被调离铁巢，战后在陆军部军需处工作。'
  }
  if (uprising) {
    return '露西亚留在铁巢，战后成为利伯塔炮兵训练单位的联络员。'
  }
  return '露西亚在战后离开了陆军部军需处，没有人知道她去了哪里。'
}

const alvaroFate = (flags: StoryFlags, id: EndingId): string => {
  if (id === 'celebrated') {
    return '阿尔瓦罗因不服从蒙特罗的最终命令，在将军被召回国后的短暂空档里被强制退役。国王后来没有再想起这件事。'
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
        '首府守军在王室军事监察处的协调下打开城门，向国王任命的代表投降。铁巢只向守军指挥所发射了一发催泪弹。',
        '国王随后召蒙特罗将军回国述职；数周后，他被解除前线指挥权。国王返回首都，亲自主持最高统帅部事务。',
        '在蒙特罗被解除职务前的短暂空档里，他签署了铁巢炮组的人事令：阿尔瓦罗因不服从最终命令被强制退役。国王后来没有再想起这件事。',
        '阿德里安没有再回北陆。他在阿尔塔米拉城外停留了很久，直到那座城市重新有了炊烟。',
      ],
      newspaper: endingNewspaper(id),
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
      newspaper: endingNewspaper(id),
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
      '三发催泪弹落进将军指挥所。利伯塔突击小队趁乱突入，将蒙特罗将军从指挥所里拖了出来。',
      '王国军炮兵阵地停止开火。步兵单位开始后撤。国王陛下随后发布诏令，宣布停止一切军事行动，大军撤回北陆。',
      '铁巢没有回北陆。它被编入利伯塔的炮兵训练单位，停在首府外围的一片空地上。炮管朝北，不再朝南。',
      '你成为铁巢的炮长。将军被关在利伯塔的战俘营里，据看守说，他每天都在写回忆录，标题是《我的统一战争》。没有人看。',
    ],
    newspaper: endingNewspaper(id),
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
