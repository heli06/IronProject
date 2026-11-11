import type { Script, ScriptLine, SpeakerId } from '../game/types'

const line = (speaker: SpeakerId, text: string, variant?: ScriptLine['variant']): ScriptLine => ({
  speaker,
  text,
  ...(variant ? { variant } : {}),
})

const narrator = (text: string) => line('narrator', text, 'narration')

export const CHAPTER1_AWARD: Script = {
  id: 'chapter1-award',
  lines: [
    line('emilio', '收到嘉奖令。最高统帅部签发。'),
    narrator('（他把打印纸递给阿尔瓦罗。阿尔瓦罗接过来看了一遍，没什么表情。）'),
    line('alvaro', '最高统帅部通令嘉奖铁巢炮组，上次实弹演习中表现出色，圆满完成各项任务。'),
    line('alvaro', '炮长阿尔瓦罗·德·拉·塞尔纳晋升上尉军衔。'),
    narrator('（他把纸翻到下一页。）'),
    line('alvaro', '装填手卡洛斯·鲁伊斯、通讯兵埃米利奥、标绘手阿德里安·维拉，各记嘉奖一次。'),
    line('carlos', '嘉奖？轰炸了医院，竟然还有嘉奖？'),
    line('alvaro', '记住。医院是被利伯塔袭击的。和我们没有关系。即使有关系，也没关系。'),
    narrator('（短暂沉默。）'),
    line('alvaro', '说正事。王国军队要动了。'),
    narrator('（他把电传纸放在台面上，用手指点了一下地图上的一个位置。）'),
    line('alvaro', '最高统帅部命令铁巢向前推进，配合王国军队进入圣安东。这是铁巢第一次实战。所有人打起精神。'),
    line('carlos', '圣安东……'),
    line('alvaro', '有问题？'),
    line('carlos', '没有。没问题。'),
    narrator('（阿尔瓦罗看了他一眼，没追问，转身去检查火炮状态。）'),
  ],
}

export const CHAPTER1_REQUEST: Script = {
  id: 'chapter1-request',
  lines: [
    narrator('（卡洛斯等阿尔瓦罗走远了，凑到你旁边，压低声音。）'),
    line('carlos', '眼镜。我妹妹玛丽亚在圣安东。'),
    line('carlos', '我不知道王国军队会打到哪儿。万一……万一我们要轰击的目标，离她家太近……'),
    narrator('（他停了一下。）'),
    line('carlos', '你能不能，必要的时候，打偏一点。'),
    line('player', '……你知道你在让我做什么吗？'),
    line('carlos', '我知道。我没让你不打。她家在城东圣安东街那边，地图上大概是E4那一带。往旁边偏个一格就行。拜托了。'),
  ],
}

export const CHAPTER1_TARGETS: Script = {
  id: 'chapter1-targets',
  lines: [
    narrator('（埃米利奥的电台响了。）'),
    line('emilio', '目标清单。三个。'),
    line('alvaro', '念。'),
    line('emilio', '目标一：圣安东城北，利伯塔军队集结地。'),
    line('emilio', '目标二：城西弹药存放点。'),
    line('emilio', '目标三：城东圣安东街区域，疑似利伯塔军队指挥所。'),
    narrator('（卡洛斯在座位上楞了一下，没抬头。）'),
    line('alvaro', '标绘手，按顺序来。'),
  ],
}

export const CHAPTER1_DEVIATION: Script = {
  id: 'chapter1-deviation',
  lines: [
    line('emilio', '观察哨报告。落点略有偏差。但有大量平民从E4区域逃出。观察哨建议停止轰击。'),
    line('alvaro', '向上级汇报。铁巢炮组报告：观察到预定轰击区域有大量平民，请求指示。'),
    line('emilio', '是。'),
    narrator('（他发报。等了一会儿。电台连续响了两声。）'),
    line('emilio', '两封回电。'),
    line('alvaro', '念。'),
    line('emilio', '第一封，最高统帅部命令：“按原定目标继续轰击E4。”'),
    line('alvaro', '第二封。'),
    line('emilio', '王室军事监察处命令：“立即停止对E4区域的轰击。该区域有平民活动迹象，须重新评估目标性质。”'),
    narrator('（炮塔里安静了几秒。）'),
    line('player', '上尉，开不开火？'),
    line('alvaro', '……先别动。'),
    narrator('（转向埃米利奥）'),
    line('alvaro', '向上级汇报命令冲突。最高统帅部要求继续，王室军事监察处要求停止。请求裁决。'),
    line('emilio', '是。'),
    narrator('（他发报。等待的时间比之前长。一动不动。埃米利奥的电台终于响了。）'),
    line('emilio', '回电。“经协调，停止对E4区域的轰击。铁巢炮组待命。”'),
    line('alvaro', '停止轰击。炮组待命。'),
    narrator('（卡洛斯瘫在座位上，长长地出了一口气。没说话。）'),
  ],
}

export const CHAPTER1_AFTERMATH: Script = {
  id: 'chapter1-aftermath',
  lines: [
    narrator('（露西亚推车进来。）'),
    line('lucia', '补给到了。罐头、弹药，还有今天的报纸——'),
    line('carlos', '露西亚。'),
    narrator('（他走过去，压低声音。）'),
    line('carlos', '拜托你一件事。你姨妈是不是有和南边做生意？帮我问问妹妹玛丽亚的情况吧，真的拜托了。'),
    line('lucia', '卡洛斯，冷静些。这我肯定会帮你的。'),
    narrator('（她从推车侧兜里摸出一个小纸包，塞进卡洛斯手里。）'),
    line('lucia', '这是给你带的止痛药。你头疼又犯了吧？'),
    narrator('（阿尔瓦罗走过来。）'),
    line('alvaro', '给我看看。'),
    narrator('（他拿过纸包，展开里面的说明书，看了一遍。）'),
    line('alvaro', '这是军队不允许使用的药物。服用它可能会产生嗜睡的副作用。在炮塔里，嗜睡意味着什么你应该清楚。我收缴了。'),
    line('carlos', '……是。'),
    narrator('（阿尔瓦罗把纸包收进口袋。卡洛斯回到装填位，没再说话。）'),
  ],
}

export const CHAPTER1_FLARE_BRIEF: Script = {
  id: 'chapter1-flare-brief',
  lines: [
    narrator('（埃米利奥的电台突然响了。）'),
    line('emilio', '收到紧急任务。'),
    line('alvaro', '念。'),
    line('emilio', '最高统帅部命令：铁巢炮组向圣安东市区发射照明弹，庆祝我军控制圣安东。'),
    line('emilio', '发射时间：22:00整。弹种：STAR。目标坐标：城中心广场上空。'),
    line('alvaro', '这是把照明弹当礼花弹用了。'),
    line('emilio', '蒙特罗将军可真是奇思妙想。'),
    line('alvaro', '标绘手。目标方格，城中心广场上空。弹种STAR。准备。'),
  ],
}
