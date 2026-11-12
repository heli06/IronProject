import type { Mission } from './missions'

export type FileKind = 'telegram' | 'report' | 'newspaper' | 'note'

export interface PaperDoc {
  id: string
  kind: FileKind
  header: string
  title: string
  meta?: string
  body: string[]
  signature?: string
  stamp?: string
  footer?: string
  newspaperId?:
    | 'daily'
    | 'night'
    | 'stAnton'
    | 'stAntonAftermath'
    | 'straitIncident'
    | 'chapter3'
    | 'chapter4Both'
    | 'chapter4Careful'
    | 'chapter5'
}

export const ASSIGNMENT_LETTER: PaperDoc = {
  id: 'assignment',
  kind: 'note',
  header: '阿尔登王国陆军部 · 人事处',
  title: '阿尔登王国陆军军官学校\n分配通知',
  meta: '编号：A-7 / 第 114 号',
  body: [
    '阿德里安·维拉 学员：',
    '你已完成本校测绘与标图科全部学业，经考核合格，准予毕业。',
    '根据陆军部人事处分配命令，你被分配至铁巢炮组，担任标绘手一职，军衔少尉。',
    '请你于收到本通知后十日内，持本通知及个人身份文件，前往铁巢驻地报到。',
    '此通知不得转让、涂改或遗失。',
  ],
  signature: '阿尔登王国陆军军官学校 征召处\n陆军部人事处 会签',
  stamp: '陆军部人事处',
  footer: '王历 四十七年 九月 十二日',
}

export function observationTelegram(mission: Mission): PaperDoc {
  const observations = mission.verificationObservation
    ? [...mission.observations, mission.verificationObservation]
    : mission.observations
  const byPost = new Map<string, string[]>()
  for (const observation of observations) {
    const values = byPost.get(observation.post) ?? []
    values.push(observation.label)
    byPost.set(observation.post, values)
  }

  const directTargets = mission.shotTargets?.length
    ? mission.shotTargets.join('、')
    : mission.directCoordinate
  const body = mission.directCoordinate
    ? [
        '铁巢炮组：',
        `固定目标在 ${directTargets}。`,
        `建议弹种：${mission.recommendedAmmoText ?? mission.ammo}。`,
        '以上。',
      ]
    : mission.verificationObservation
      ? [
          '铁巢炮组：',
          ...[...byPost.entries()].map(([post, values]) => `${post} 哨：${values.join('，')}。`),
          '以上。',
        ]
      : [
          '铁巢炮组：',
          ...[...byPost.entries()].map(([post, values]) => `${post} 哨：${values.join('，')}。`),
          ...(mission.observerNote ? [mission.observerNote] : []),
          ...(mission.thomasChatter
            ? [
                '另：风大，天线晃。这破观察哨我蹲三天了，蚊子多得遮天蔽日。',
                '你们炮塔里有没有人带香茅油？',
              ]
            : []),
          '以上。',
        ]

  return {
    id: `observation-${mission.id}`,
    kind: 'telegram',
    header: `铁巢炮组 · ${mission.observerSignature ?? '前沿观察哨 A'}`,
    title: '观察哨电文',
    meta: `任务编号：${mission.orderCode}　接收：埃米利奥`,
    body,
    signature: mission.observerSignature ?? '托马斯 · A 哨',
    footer: mission.telegramDate ?? '王历 四十七年 九月 十二日',
  }
}

export const TRAINING_ORDER: PaperDoc = {
  id: 'training-order',
  kind: 'telegram',
  header: '最高统帅部 · 前线电传',
  title: '实弹炮击演习命令',
  meta: '编号：T-01 / T-02　优先级：例行',
  body: [
    '铁巢炮组：',
    '今日科目：实弹炮击演习。',
    '目标一：由观察哨报告指定。目标二：由观察哨报告指定。使用高爆弹。',
    '演习结束后报告弹药消耗与火炮状态。',
    '以上。',
  ],
  signature: '最高统帅部 · 作训处',
  footer: '王历 四十七年 九月 十二日 09:40',
}

export const HOSPITAL_ORDER: PaperDoc = {
  id: 'hospital-order',
  kind: 'telegram',
  header: '最高统帅部 · 前线电传',
  title: '射击命令',
  meta: '编号：A-7 / 114　优先级：立即',
  body: [
    '铁巢炮组：',
    '目标：石桥镇东侧，废弃建筑。',
    '弹种：高爆弹。',
    '立即执行。',
    '以上。',
  ],
  signature: '最高统帅部 · 作战处',
  footer: '王历 四十七年 九月 十二日 14:10',
}

export const COORDINATE_REPLY: PaperDoc = {
  id: 'coordinate-reply',
  kind: 'telegram',
  header: '最高统帅部 · 复核回复',
  title: '坐标复核',
  meta: '编号：A-7 / 114',
  body: ['坐标无误。', '执行。'],
  signature: '前线指挥部',
  footer: '王历 四十七年 九月 十二日 14:18',
}

export const FILE_DOCS: Record<string, PaperDoc> = {
  assignment: ASSIGNMENT_LETTER,
  trainingOrder: TRAINING_ORDER,
  hospitalOrder: HOSPITAL_ORDER,
  coordinateReply: COORDINATE_REPLY,
}

export const DAILY_PAPER_ITEM: PaperDoc = {
  id: 'daily-paper',
  kind: 'newspaper',
  header: '阿尔登日报',
  title: '今日报纸',
  meta: '前线版 · 第 114 期',
  body: [],
  newspaperId: 'daily',
}

export const CHAPTER2_AFTERMATH_PAPER_ITEM: PaperDoc = {
  id: 'ch2-aftermath-paper',
  kind: 'newspaper',
  header: '阿尔登日报',
  title: '圣安东外围战事暂歇',
  meta: '圣安东版 · 第 117 期',
  body: [],
  newspaperId: 'stAntonAftermath',
}

export const CHAPTER4_BOTH_PAPER_ITEM: PaperDoc = {
  id: 'ch4-both-paper',
  kind: 'newspaper',
  header: '阿尔登日报',
  title: '王国军队击退利伯塔装甲反冲击',
  meta: '圣安东版 · 第 120 期',
  body: [],
  newspaperId: 'chapter4Both',
}

export const CHAPTER4_CAREFUL_PAPER_ITEM: PaperDoc = {
  id: 'ch4-careful-paper',
  kind: 'newspaper',
  header: '阿尔登日报',
  title: '王国军队击退利伯塔装甲反冲击',
  meta: '圣安东版 · 第 120 期',
  body: [],
  newspaperId: 'chapter4Careful',
}

export const CHAPTER5_PAPER_ITEM: PaperDoc = {
  id: 'ch5-paper',
  kind: 'newspaper',
  header: '阿尔登日报',
  title: '我军攻克利伯塔首府外围阵地',
  meta: '前线版 · 第 121 期',
  body: [],
  newspaperId: 'chapter5',
}

export const LEAFLET_DOC: PaperDoc = {
  id: 'chapter4-leaflet',
  kind: 'note',
  header: '利伯塔人民抵抗组织',
  title: '他们还要骗你多久？',
  body: [
    '他们说石桥镇的医院是利伯塔炸的。可有趣的是，阿尔登引以为傲的铁巢炮组，当天也“正好”部署在石桥镇。',
    '他们说圣安东“零平民伤亡”。去圣安东看看。去临时安置点问问。房子塌了，道路垮了，孩子还在找失散的家人。但他们只会说，是利伯塔炮击了平民区。',
    '他们说卡冈商船是利伯塔击沉的。但他们自己的报纸都写了，他们的外交使节正在和卡冈帝国勾勾搭搭。这一切都是演戏，用两船平民的生命演的戏。',
    '他们说的每一句话，都是同一个目的：让你相信这场战争是必要的。让你相信死人是有价值的。让你相信蒙特罗将军在“统一”这个国家。',
    '蒙特罗想要获得的只有权力。就连阿尔登国王，也已经不止一次对战争造成的破坏表示不满，但将军置若罔闻。战争让他有权，让他不用听国王的话。',
    '你们还记得战前的日子吗？边境开放通商，两边的人来来往往。阿尔登的集市上有利伯塔的商贩，利伯塔的学校里有阿尔登的老师。那些日子不在了。是谁把和平毁灭的？',
    '卡冈帝国就在东边看着。它看着我们打自己人。它看着我们把国库打空。它看着我们把一代人打光。等我们打累了，它就会进来。蒙特罗不会告诉你们这些。他只告诉你们“统一”。',
    '不要相信他们。不要为了一枚勋章去杀和你一样的人。',
  ],
  signature: '利伯塔人民抵抗组织',
}
