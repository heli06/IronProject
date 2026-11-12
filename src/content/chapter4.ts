import type { Script, ScriptLine, SpeakerId } from '../game/types'

const line = (speaker: SpeakerId, text: string, variant?: ScriptLine['variant']): ScriptLine => ({
  speaker,
  text,
  ...(variant ? { variant } : {}),
})

const narrator = (text: string) => line('narrator', text, 'narration')

export const CHAPTER4_INTRO: Script = {
  id: 'chapter4-intro',
  lines: [
    narrator('（炮塔内部。曾经属于卡洛斯的坐位，如今坐着一个新面孔。）'),
    line('alvaro', '这是新来的装填手。以后就是战友了，多磨合磨合，互相照顾。'),
    narrator('（新装填手朝你点了点头，没说话。）'),
    narrator('（埃米利奥面前的电台响了，夹杂着杂音。）'),
    line('emilio', '观察哨报告。利伯塔装甲部队突破了我军外围防线，正在进入圣安东城区，至少十六辆重型坦克，还有伴随步兵。'),
    line('alvaro', '外围防线破了？'),
    line('emilio', '观察哨说，防线守军已经后撤进入城区。敌军装甲部队正在城区街道上推进。'),
    narrator('（阿尔瓦罗沉默了几秒。）'),
    line('alvaro', '首要目标是重型坦克，注意使用穿甲弹。伴随步兵交给其他守军。所有人，准备战斗！'),
  ],
}

export const CHAPTER4_ROUND1_INTRO: Script = {
  id: 'chapter4-round1-intro',
  lines: [
    line('emilio', '观察哨报告。装甲集群正在沿城北街道推进。'),
    line('alvaro', '标绘手，第一轮。目标在移动，按观察哨建议加提前量。'),
  ],
}

export const CHAPTER4_AFTER_ROUND1: Script = {
  id: 'chapter4-after-round1',
  lines: [
    line('emilio', '命中，有效杀伤。但仍有残余敌人正在推进。'),
    line('emilio', '第二轮数据来了。你看一下。'),
    line('alvaro', '标绘手，先按现有数据标绘。'),
  ],
}

export const CHAPTER4_ROUND2_REPORT: Script = {
  id: 'chapter4-round2-report',
  lines: [
    line('player', '由于观察哨数据缺失，目前有两个可能的目标点。无法确认敌军的准确位置。'),
    line('alvaro', '那就把两个目标点都炸一遍。铁巢不缺炮弹。'),
  ],
}

export const CHAPTER4_WEST_REPORT: Script = {
  id: 'chapter4-west-report',
  lines: [
    narrator('（埃米利奥的电台响了。）'),
    line('emilio', '观察哨报文：D4 打错了。那里没有装甲目标，炮弹落入居民区，附近民居受损。'),
    line('alvaro', '这是战争必要的代价。不要分心，完成任务。'),
  ],
}

export const CHAPTER4_PROTEST: Script = {
  id: 'chapter4-protest',
  lines: [
    line('player', '观察哨数据不完整，应该等核实。城区内还有平民，可能造成不必要的平民伤亡。'),
    narrator('（阿尔瓦罗看了你一眼，没有立刻回应。然后他转向埃米利奥。）'),
    line('alvaro', '给观察哨发报，请求更完整的指引。同时准备两个目标点的射击诸元。'),
    line('emilio', '是。'),
    narrator('（埃米利奥发报。过了一会儿，新的电文到达。）'),
    line('emilio', '第三观察哨新补充了观测数据。'),
    line('alvaro', '按电文重新标绘。排除掉错误的点再打。'),
  ],
}

export const CHAPTER4_TEAR_REQUEST: Script = {
  id: 'chapter4-tear-request',
  lines: [
    line('emilio', '敌人装甲部队已经摧毁。'),
    line('emilio', '但伴随步兵躲进了街边建筑里，友军几次尝试清剿都被打退。'),
    line('emilio', '友军请求发射催泪弹，把敌军步兵从建筑里熏出来。'),
    line('emilio', '观察哨电文：目标坐标 H2，街边建筑区。'),
    line('alvaro', '回复友军，让他们等三分钟。标绘手，准备。'),
  ],
}

export const CHAPTER4_AFTER_TEAR: Script = {
  id: 'chapter4-after-tear',
  lines: [
    line('emilio', '友军电报。敌军步兵已撤出建筑，向我方投降。'),
    line('alvaro', '停止射击。'),
  ],
}

export const CHAPTER4_AFTER_BATTLE: Script = {
  id: 'chapter4-after-battle',
  lines: [
    narrator('（装甲反冲击被击退。炮塔里没有欢呼，只有新装填手手忙脚乱清理炮膛的动静。）'),
    line('alvaro', '任务完成。各自归位。'),
  ],
}

export const CHAPTER4_ALVARO_CHAT: Script = {
  id: 'chapter4-alvaro-chat',
  lines: [
    line('alvaro', '这个新装填手真的不太熟练。'),
    line('alvaro', '哎，卡洛斯……我原以为纪律能让他撑过去。'),
  ],
}

export const CHAPTER4_EMILIO_CHAT: Script = {
  id: 'chapter4-emilio-chat',
  lines: [
    line('emilio', '托马斯的父亲还困在利伯塔首府。'),
    line('emilio', '托马斯帮忙找了渠道，但他父亲就是不回来，说学校还有学生，他作为校长不能走。即使那是敌人的学校。'),
  ],
}

export const CHAPTER4_LUCIA_CHAT: Script = {
  id: 'chapter4-lucia-chat',
  lines: [
    line('lucia', '卡洛斯死了，我认识的很多人都死了。'),
    line('lucia', '这场战争到底有什么意义？'),
  ],
}

export const CHAPTER4_LEAFLET_INTRO: Script = {
  id: 'chapter4-leaflet-intro',
  lines: [
    narrator('（自由活动结束。露西亚推着空车准备离开，又停了下来。）'),
    line('lucia', '……这个给你。别让别人看见。'),
    narrator('（她把一张折得很小的纸塞进你手里。）'),
  ],
}

export const CHAPTER4_LEAFLET_HIDDEN: Script = {
  id: 'chapter4-leaflet-hidden',
  lines: [
    narrator('（你把传单折好，塞进了自己的铺位下面。）'),
  ],
}

export const CHAPTER4_LEAFLET_REPORTED: Script = {
  id: 'chapter4-leaflet-reported',
  lines: [
    narrator('（你把传单交给了阿尔瓦罗。他看完后亲自操作电台发了几封电报。）'),
    narrator('（之后送军需，来的就不再是露西亚了。）'),
  ],
}
