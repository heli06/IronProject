import type { Script, ScriptLine, SpeakerId } from '../game/types'

const line = (speaker: SpeakerId, text: string, variant?: ScriptLine['variant']): ScriptLine => ({
  speaker,
  text,
  ...(variant ? { variant } : {}),
})

const narrator = (text: string) => line('narrator', text, 'narration')

export const CHAPTER5_BRIEFING: Script = {
  id: 'chapter5-briefing',
  lines: [
    narrator('（炮塔内部。新的一天到来了。）'),
    line('alvaro', '都过来。我说一下当前局势，和今天的任务。'),
    line('alvaro', '我军和卡冈的部队正在向南推进。利伯塔军队退到了几个筑垒据点里，依托永备工事。'),
    line('alvaro', '前线军队需要我们铁巢来拔掉这几个据点。'),
    narrator('（他用铅笔在地图上点了两下。）'),
    line('alvaro', '首先是这个山头上的堡垒。掩体很厚，前线的小炮打不动。需要铁巢连续轰击。'),
    line('alvaro', '然后这里有一个地道群。我军侦察兵发现了通风口的位置。先打催泪弹，把敌军熏出来，然后打高爆弹消灭敌人。'),
    line('alvaro', '开始行动吧。'),
  ],
}

export const CHAPTER5_BORE_CHECK: Script = {
  id: 'chapter5-bore-check',
  lines: [
    line('emilio', '两发都偏了。观察哨说落点都在堡垒前方。'),
    line('alvaro', '怎么都打偏了？停下，进行火炮状态检查。'),
    narrator('（他走到炮尾，拉开炮闩，用手电筒往炮膛里照。）'),
    line('alvaro', '炮膛脏成这样。装填手，最近一次清膛是什么时候？'),
    line('loader', '报告。昨天早上清过。'),
    line('alvaro', '从昨天早上到现在，打了多少炮弹？'),
    line('loader', '两个基数。'),
    line('alvaro', '为什么不及时清理？'),
    line('loader', '规程写的是每日清膛一次。我打算今天打完后再组织清理工作。'),
    narrator('（阿尔瓦罗伸手从炮膛里摸了一把，抽出来，手指上全是黑灰和细碎的金属屑。）'),
    line('alvaro', '规程写的是每日一次。但铁巢的炮膛，打完两轮就脏成这样。'),
    line('loader', '……我按规程操作的。'),
    line('alvaro', '规程是规程，实际是实际。你要多动脑子。'),
    line('alvaro', '你的前任，以前打完一个基数就清膛。用炮膛刷，接在装弹机的推杆上，从炮尾送进去，来回拉。'),
    line('alvaro', '刷到膛线里没有积炭为止。'),
    line('alvaro', '一根炮管清彻底，他要花小半天。他自己知道铁巢的炮膛比规程写的脏得快。'),
    line('alvaro', '清。现在清。炮膛刷在那里。我给上级发报请求修整。清完了再打。'),
    narrator('（新装填手去拿炮膛刷。阿尔瓦罗站在旁边看了一会儿，然后转向你。）'),
    line('alvaro', '你也别闲着，去搭把手。'),
    line('player', '是，长官！'),
  ],
}

export const CHAPTER5_AFTER_CLEANING: Script = {
  id: 'chapter5-after-cleaning',
  lines: [
    line('alvaro', '清理工作完毕。继续执行原定计划。'),
    line('emilio', '目标不变。'),
  ],
}

export const CHAPTER5_BETWEEN_TARGETS: Script = {
  id: 'chapter5-between-targets',
  lines: [
    line('emilio', '堡垒已经打掉。弹药库殉爆，山头上面全是烟。'),
    line('alvaro', '下一个，地道群。先催泪弹，再高爆弹。'),
    line('emilio', '是。'),
  ],
}

export const CHAPTER5_COUNTER_BRIEF: Script = {
  id: 'chapter5-counter-brief',
  lines: [
    line('emilio', '上尉，第二目标有残余步兵群发动反冲锋，需要补射。'),
    line('emilio', '观察哨给了方位和距离，要求西修正 2 格。'),
    line('alvaro', '装填高爆弹，补射。'),
  ],
}

export const CHAPTER5_AFTER_BATTERY: Script = {
  id: 'chapter5-after-battery',
  lines: [
    line('emilio', '目标清除。观察哨确认步兵群已经散了。'),
    line('alvaro', '今天的任务结束。各自归位。'),
    narrator('（炮塔里安静下来，只剩下炮膛冷却时细碎的金属声。）'),
  ],
}

export const CHAPTER5_ALVARO_CHAT: Script = {
  id: 'chapter5-alvaro-chat',
  lines: [
    line('alvaro', '王国和卡冈的军队即将进军利伯塔首府，阿尔塔米拉。'),
    line('alvaro', '战争就快结束了。'),
    narrator('（阿尔瓦罗把铅笔搁在地图上，视线停在阿尔塔米拉的方向，过了一会儿才移开。）'),
    line('alvaro', '等进了首府，我想先睡一整天。'),
    line('alvaro', '……别告诉其他人。'),
  ],
}

export const CHAPTER5_EMILIO_CHAT: Script = {
  id: 'chapter5-emilio-chat',
  lines: [
    line('emilio', '今天的观察哨署名都不是托马斯。'),
    line('emilio', '我发报问了。托马斯的观察哨被敌军炮火覆盖了。'),
    line('emilio', '情况不明。没有人知道他现在怎么样。'),
  ],
}

export const CHAPTER5_LUCIA_CHAT: Script = {
  id: 'chapter5-lucia-chat',
  lines: [
    line('lucia', '今天的补给都在这里了。'),
    line('lucia', '过会儿有话和你说。先别走远。'),
  ],
}

export const CHAPTER5_LUCIA_MARIA_CHAT: Script = {
  id: 'chapter5-lucia-maria-chat',
  lines: [
    line('lucia', '今天的补给都在这里了。'),
    line('lucia', '我姨妈那边接了一批从圣安东撤出来的人。'),
    line('lucia', '其中一个叫玛丽亚·鲁伊斯。她还活着。'),
    line('lucia', '过会儿有话和你说。先别走远。'),
  ],
}

export const CHAPTER5_LUCIA_NEUTRAL_CHAT: Script = {
  id: 'chapter5-lucia-neutral-chat',
  lines: [
    line('lucia', '今天的补给都在这里了。'),
    line('lucia', '清单你收好，别又弄丢。'),
    line('lucia', '……就这样。'),
  ],
}

export const CHAPTER5_LUCIA_MARIA_NEUTRAL_CHAT: Script = {
  id: 'chapter5-lucia-maria-neutral-chat',
  lines: [
    line('lucia', '今天的补给都在这里了。'),
    line('lucia', '我姨妈那边接了一批从圣安东撤出来的人。'),
    line('lucia', '其中一个叫玛丽亚·鲁伊斯。她还活着。'),
    line('lucia', '清单你收好，别又弄丢。'),
  ],
}
