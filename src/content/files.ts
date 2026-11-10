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
  newspaperId?: 'daily' | 'night' | 'stAnton' | 'stAntonAftermath' | 'straitIncident'
}

export const ASSIGNMENT_LETTER: PaperDoc = {
  id: 'assignment',
  kind: 'note',
  header: '阿尔登王国陆军部 · 征召处',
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
  const byPost = new Map<string, string[]>()
  for (const observation of mission.observations) {
    const values = byPost.get(observation.post) ?? []
    values.push(observation.label)
    byPost.set(observation.post, values)
  }

  return {
    id: `observation-${mission.id}`,
    kind: 'telegram',
    header: '铁巢炮组 · 前沿观察哨 A',
    title: '观察哨电文',
    meta: `任务编号：${mission.orderCode}　接收：埃米利奥`,
    body: [
      '铁巢炮组：',
      ...(mission.directCoordinate
        ? [`观察哨直接报读坐标：${mission.directCoordinate}。`]
        : [...byPost.entries()].map(([post, values]) => `${post} 哨：${values.join('，')}。`)),
      ...(mission.directCoordinate ? [] : ['读数已按风向与天线偏差修正。']),
      ...(mission.observerNote ? [mission.observerNote] : []),
      ...(mission.thomasChatter
        ? [
            '另：风大，天线晃。这破观察哨我蹲三天了，蚊子比信号多。',
            '你们炮塔里有没有人带香茅油？',
          ]
        : []),
      '以上。',
    ],
    signature: '托马斯 · A 哨',
    footer: '王历 四十七年 九月 十二日',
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
  signature: '陆军部训练处',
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
  signature: '陆军部作战处',
  footer: '王历 四十七年 九月 十二日 14:10',
}

export const COORDINATE_REPLY: PaperDoc = {
  id: 'coordinate-reply',
  kind: 'telegram',
  header: '最高统帅部 · 复核回复',
  title: '坐标复核',
  meta: '编号：A-7 / 114',
  body: ['坐标无误。', '执行。'],
  signature: '指挥部',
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
