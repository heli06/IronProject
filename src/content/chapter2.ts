import type { Script, ScriptLine, SpeakerId } from '../game/types'

const line = (speaker: SpeakerId, text: string, variant?: ScriptLine['variant']): ScriptLine => ({
  speaker,
  text,
  ...(variant ? { variant } : {}),
})

const narrator = (text: string) => line('narrator', text, 'narration')

export const CHAPTER2_BRIEFING: Script = {
  id: 'chapter2-briefing',
  lines: [
    line('emilio', '新命令。最高统帅部签发。'),
    line('alvaro', '念。'),
    line('emilio', '铁巢炮组于今日11:08，对海峡两艘停泊船只实施炮击。坐标由观察哨报告确定。弹种：HE。'),
    line('carlos', '船只？什么船？'),
    line('emilio', '电文没写。只写了“两艘船只”。'),
    line('carlos', '军舰？运输船？还是什么？'),
    line('alvaro', '埃米利奥，给观察哨发报。让他们看看那两艘船是什么。'),
    line('emilio', '是。'),
    narrator('（电台响了一阵。）'),
    line('emilio', '观察哨回电。两艘船只，均是卡冈帝国籍商船。停留在这里似乎是等待补给。'),
    line('carlos', '商船？还是卡冈籍的？蒙特罗将军到底想要干什么？'),
    line('emilio', '和上次炮击医院一样，想嫁祸给利伯塔吧。'),
    line('carlos', '上次打了医院，这次竟然还要打民船？'),
    line('carlos', '要是打利伯塔的军舰我没话说，可这是民船啊。'),
    line('carlos', '就民船那防护，被我们的炮弹打中，那真的就完蛋了。'),
    line('carlos', '这还是卡冈籍的船，一艘没参战的国家的船，我们攻击它是非常不人道的！'),
    line('carlos', '要是卡冈帝国也卷进战火，那真不知还会死多少人——'),
    line('alvaro', '卡洛斯。命令就是命令。'),
    line('carlos', '可这——'),
    line('alvaro', '卡洛斯。'),
    narrator('（阿尔瓦罗的声音不大，但炮塔里一下安静了。）'),
    line('alvaro', '命令写的是“两艘船只”。11:08开火。这是最高统帅部的命令。别的信息我们都应当不知道。你听清楚了吗？'),
    line('carlos', '……听清楚了。'),
    line('alvaro', '回到你的位置。'),
    narrator('（卡洛斯回到装填位，没再说话。阿尔瓦罗把电传纸折好，放在台面上。）'),
    line('alvaro', '距离11:08还有一个小时。各自检查装备，等着。'),
  ],
}

export const CHAPTER2_CARLOS_CHAT: Script = {
  id: 'chapter2-carlos-chat',
  lines: [
    line('carlos', '眼镜。我刚才是不是说得太多了。'),
    line('carlos', '我知道上尉不爱听。可我说的哪句是假的？卡冈还没参战。'),
    line('carlos', '我们打它的船，不管能不能嫁祸成功，它就会参战。仗越打越大，死的人越来越多。'),
    line('carlos', '我曾经认为参军是很光荣的，可是现在，可是现在……'),
  ],
}

export const CHAPTER2_ALVARO_CHAT: Script = {
  id: 'chapter2-alvaro-chat',
  lines: [
    line('alvaro', '如果没有要事汇报，就回到你的战斗位置。'),
    line('alvaro', '距离11:08还有一个小时。各自检查装备，等着。'),
  ],
}

export const CHAPTER2_EMILIO_CHAT: Script = {
  id: 'chapter2-emilio-chat',
  lines: [
    line('emilio', '有时候我会收听民间的通讯解闷，很有意思的。'),
    line('emilio', '特别是卡冈的商船，最有意思，他们喜欢在频道上演奏。'),
    line('emilio', '他们等泊位的时候演奏，过海峡的时候也演奏。卡冈民谣，听不懂，调子倒是挺欢。'),
    line('emilio', '他们又开始了。你也来听听吧。'),
  ],
}

export const CHAPTER2_AFTER_SHIP1: Script = {
  id: 'chapter2-after-ship1',
  lines: [
    line('emilio', '观察哨汇报。第一艘商船被命中，燃起大火。确认目标已摧毁，无需补射。'),
    line('alvaro', '准备瞄准第二艘。卡洛斯，确认火炮状态。'),
    line('carlos', '……是。'),
    narrator('（他没动。手还按着太阳穴。）'),
    line('alvaro', '卡洛斯？'),
    line('carlos', '上尉，我偏头疼突然犯了。'),
    narrator('（阿尔瓦罗走过去，看了他一眼。）'),
    line('alvaro', '多久了？'),
    line('carlos', '早上就开始了。本来还不严重，但现在突然有点厉害。'),
    line('alvaro', '给你三分钟时间，可以恢复过来吗？'),
    line('carlos', '可能不太够，上尉。除非你能给我上次被你扣下的止痛药。'),
    narrator('（阿尔瓦罗来回踱步。）'),
    line('alvaro', '去坐着休息吧。辛苦了。接下来的工作，我来。'),
    line('carlos', '上尉……？'),
    line('alvaro', '去休息吧。执行命令。'),
    narrator('（卡洛斯没再说话，慢慢走到炮塔后部坐下，头靠着舱壁，闭上了眼睛。）'),
    narrator('（阿尔瓦罗走到火炮状态面板前，扫了一眼，然后转向你。）'),
    line('alvaro', '火炮状态正常。标绘手，确认第二艘船的坐标。'),
  ],
}

export const CHAPTER2_DISTRESS: Script = {
  id: 'chapter2-distress',
  lines: [
    line('emilio', '观察哨汇报。第二艘商船被命中水线，快速侧倾。判断目标将在一小时内沉没。无需补射。'),
    narrator('（一阵沉默。）'),
    line('alvaro', '任务完成。各自归位。'),
    narrator('（话音刚落，埃米利奥面前的电台响了，夹杂着杂音。）'),
    line('emilio', '收到求救信号。民用频段。卡冈话。是那两艘船发出来的。'),
    line('emilio', '“SOS！SOS！卡冈商船红隼号、海雀号遭不明袭击，请求救援，请求救援！”'),
    line('emilio', '信号在重复。他们还在发。'),
    line('alvaro', '向上级发报。铁巢炮组报告：已完成预定任务，收到幸存者求救信号，商请派出救援队。'),
    line('emilio', '是。'),
    narrator('（他切换频道，发报。过了一会儿。）'),
    line('emilio', '上级回电。“已第一时间派出救援队前往救援。”'),
    line('alvaro', '知道了。任务结束。'),
    narrator('（炮塔里没人说话。明明是一次成功的任务，但无人有庆功的兴致。空气中飘散着上尉煮的咖啡味。）'),
  ],
}

const luciaIntro = (): ScriptLine[] => [
  narrator('（露西亚推车进来。）'),
  line('lucia', '最近一批补给。新鲜蔬菜和水果供应紧张，这次送的基本是罐头。'),
  narrator('（她把东西放下，走到卡洛斯旁边，压低声音。）'),
  line('lucia', '卡洛斯。我托姨妈打听了。你妹妹……'),
  narrator('（卡洛斯抬起头。）'),
  line('carlos', '她怎么样？'),
]

const luciaPaper = (): ScriptLine[] => [
  narrator('（她走到你旁边，把一份报纸放在台面上，用手指点了点其中一篇文章。）'),
  line('lucia', '今天的报纸。你看看这篇。'),
  narrator('（报纸上写着：“利伯塔炮击卡冈商船，海峡局势骤然紧张”。）'),
  line('lucia', '报纸上说，是利伯塔的炮打的。是真的吗？'),
  narrator('（她看着你。）'),
]

export const CHAPTER2_LUCIA_INJURED: Script = {
  id: 'chapter2-lucia-injured',
  lines: [
    ...luciaIntro(),
    line('lucia', '她活下来了。伤得不轻，但人还在。'),
    line('carlos', '谢谢。谢谢你，露西亚。'),
    ...luciaPaper(),
  ],
}

export const CHAPTER2_LUCIA_KILLED: Script = {
  id: 'chapter2-lucia-killed',
  lines: [
    ...luciaIntro(),
    line('lucia', '卡洛斯……她没能撑过去。'),
    narrator('（卡洛斯没说话，慢慢滑坐在地上。）'),
    line('lucia', '……请节哀。'),
    ...luciaPaper(),
  ],
}

export const CHAPTER2_LUCIA_TRUTH: Script = {
  id: 'chapter2-lucia-truth',
  lines: [
    line('player', '是我们打的。'),
    line('lucia', '……我就知道。报纸上的字，我一个都不信。'),
  ],
}

export const CHAPTER2_LUCIA_COVER: Script = {
  id: 'chapter2-lucia-cover',
  lines: [
    line('player', '报纸上怎么写，就是怎么写的。'),
    line('lucia', '是吗……'),
  ],
}
