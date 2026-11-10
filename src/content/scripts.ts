import type { Script, ScriptLine, SpeakerId } from '../game/types'

const l = (
  speaker: SpeakerId,
  text: string,
  extra: Partial<Omit<ScriptLine, 'speaker' | 'text'>> = {},
): ScriptLine => ({ speaker, text, ...extra })

const n = (text: string): ScriptLine => l('narrator', text, { variant: 'narration' })

export const OPENING: Script = {
  id: 'opening',
  lines: [
    l('unknown', '新来的？分配通知和身份文件。'),
    n('（你递过文件。铁皮舱壁把纸页的摩擦声放得很大。）'),
    l('unknown', '阿德里安·维拉。测绘与标图科。少尉。信息确认无误。'),
    l('alvaro', '我是阿尔瓦罗·德·拉·塞尔纳中尉，铁巢炮长。你的直接上级。', {
      revealStage: true,
    }),
    l('alvaro', '……'),
    l('alvaro', '你应该回答，是，长官。'),
    l('player', '是，长官！'),
    l('alvaro', '很好。跟我来。认识一下炮组。'),
    n('（你跟着他走进炮塔深处。首先看到一个人蹲在工具箱旁。圆脸，头发有点乱，双手忙着整理东西。）'),
    l('alvaro', '这是卡洛斯，装填手。'),
    l('carlos', '这位是新来的标绘手？我还以为会来个年纪大点的。'),
    l('player', '你好，我是阿德里安。'),
    l('carlos', '你好你好，以后我们就是战友了~ 哎呀，握手就不用了，手上全是油。'),
    n('（你还没来得及回答，身后传来一声喊。）'),
    l('unknown', '劳驾让一下！'),
    n('（你一回头，一辆堆满物资的推车几乎贴着你停住。推车后面探出一张脸，扎着马尾，几颗雀斑，眼睛明亮有神。）'),
    l('lucia', '咦，没见过的生面孔。你是哪位呀？'),
    l('player', '阿德里安。新来的标绘手。'),
    l('lucia', '标绘手？我懂了，就是在地图上算目标方位的？'),
    l('player', '差不多。'),
    l('lucia', '真厉害，这是文化人才能干的活儿。我就不行，看字就困。'),
    n('（你一下子不知道说什么。）'),
    l('lucia', '我叫露西亚，军需处的。在这铁壳子里嫌闷了，我可以偷偷帮你带杂志呀。'),
    l('player', '……好。'),
    l('lucia', '你话真少。要来点薄荷糖吗？我姨妈自己做的。'),
    n('（她从兜里摸出几颗用油纸包着的硬糖，硬塞到你手里。）'),
    l('alvaro', '露西亚。'),
    l('lucia', '——中尉！您在这儿啊。我没看见您……'),
    l('alvaro', '补给清单。'),
    l('lucia', '在这儿在这儿。劳驾您也让让，我推车进去。'),
    n('（她匆匆给中尉塞了张纸，推车进去，顺手给卡洛斯和角落里的一位塞了几颗糖。原来角落里还有一位。）'),
    l('alvaro', '阿德里安。炮塔里不允许携带未经批准的东西进来。托人携带也不行。'),
    l('player', '是，长官！'),
    l('alvaro', '还有那位是埃米利奥，通讯兵。'),
    n('（角落里那位略微侧过身，挥了挥手。）'),
    l('emilio', '你好。'),
    n('（他又转了回去。）'),
    l('alvaro', '埃米利奥，今天的训练命令下达了吗？'),
    l('emilio', '正在接收。请稍等。'),
    n('（电台开始工作，纸带一格一格地吐出来。）'),
    l('emilio', '接收完毕。今日科目：实弹炮击演习。'),
    l('alvaro', '正好阿德里安也到了。那就开始吧。露西亚，你该离场了。'),
    l('lucia', '可是中尉，物资我还没整理好……'),
    l('alvaro', '磨磨蹭蹭。'),
    l('alvaro', '……物资整理在演练结束后继续。你可以先留下，但不许干扰演习。'),
    l('lucia', '谢谢中尉！'),
    n('（中尉走到标绘桌前，把一张方格纸铺开。）'),
    l('alvaro', '阿德里安，过来坐这儿。以后这就是你的战位。'),
    n('（标绘桌比你想象的更旧。纸面被无数条铅笔线磨得发亮，边角压着黄铜尺和一支削得很短的铅笔。）'),
    l('alvaro', '你从观测哨的报告里读出方位和距离，在图上的方格网里找到交点，然后把方格编号敲进火控系统。'),
    l('alvaro', '你读出的编号，就是炮弹要去的地方。'),
    l('alvaro', '开始吧。'),
  ],
}

export const TUTORIAL_BRIEFING: Script = {
  id: 'tutorialBriefing',
  lines: [
    l('emilio', '观察哨报告接收中……接收完毕。'),
    l('carlos', '你输入完了我复核，复核完我按按钮。我会帮你把控的。'),
    l('alvaro', '第一发。开始标绘目标坐标。'),
    l('carlos', '别紧张。第一次都这样。'),
    l('lucia', '我竟然有点为你们感到紧张……'),
    l('alvaro', '露西亚，保持安静。'),
    l('lucia', '……对不起。'),
    l('alvaro', '阿德里安，开始标绘。'),
  ],
}

export const AFTER_MISSION_1: Script = {
  id: 'afterMission1',
  lines: [
    l('carlos', '中了。可以啊，阿德里安。'),
    l('alvaro', '第二发。开始标绘目标坐标。'),
    l('alvaro', '看清楚了再输入。'),
  ],
}

export const AFTER_MISSION_2: Script = {
  id: 'afterMission2',
  lines: [
    l('alvaro', '演习结束。'),
    n('（他看了一眼表，把铅笔放回笔槽。）'),
    l('alvaro', '新的命令下达前，自由活动。但不允许离开炮塔。'),
    l('carlos', '嘿，眼镜，技术不错啊，第一次演习就打这么准，比你的前任强多了。'),
    l('player', '你是在……喊我？'),
    l('carlos', '当然是喊你，除了你还有谁戴眼镜？'),
    l('lucia', '卡洛斯就喜欢给人起外号。阿德里安，今日份的报纸我整理好了，要看看吗？'),
    n('（自由活动。你可以看报纸，也可以和炮组聊聊。）'),
    l('emilio', '托马斯又在频道里闲聊了。'),
    l('alvaro', '别把咖啡洒在图板上。'),
  ],
}

export const CHAT_ALVARO: Script = {
  id: 'chatAlvaro',
  lines: [
    l('alvaro', '技术不错，看来军校还是教了点有用的。来杯咖啡？'),
    l('player', '是，长官！'),
    l('alvaro', '倒也不用这么严肃。'),
    l('player', '是，长官！'),
    l('alvaro', '……'),
  ],
}

export const CHAT_CARLOS: Script = {
  id: 'chatCarlos',
  lines: [
    l('carlos', '别喝中尉的咖啡，难喝死了。但没人敢和他说。'),
    l('player', '真的？'),
    l('carlos', '难喝得能诱发我的偏头疼。嘶，想起这事儿我就又开始头疼了。'),
    l('carlos', '不提这个了。对了，我是本地人，你要是有什么事情可以和我说，我帮你想怎么办。'),
    l('player', '谢谢。'),
    l('carlos', '我妹妹玛丽亚，去利伯塔了。去年搬过去的，在那边找了份工。她说利伯塔那边挣钱很容易。'),
    l('player', '你想她吗？'),
    l('carlos', '想啊。等攒够假，我就去看她。'),
  ],
}

export const CHAT_LUCIA: Script = {
  id: 'chatLucia',
  lines: [
    l('lucia', '我姨妈说，边境哨卡最近增派了很多士兵，检查也变严格了。也不知道怎么了。'),
    l('player', '你姨妈是在边境做生意吗？'),
    l('lucia', '对呀，和南边。最近她的货物每次通关都要被检查好久。'),
    l('player', '什么时候开始的？'),
    l('lucia', '就这两个月的事。'),
    l('lucia', '还想吃糖吗？我这里还有。'),
  ],
}

export const CHAT_EMILIO: Script = {
  id: 'chatEmilio',
  lines: [
    l('emilio', '这个托马斯……'),
    l('player', '哪个托马斯？'),
    l('emilio', '就是观察哨的那个托马斯。他老是在军用频道闲聊。'),
    n('（他把一张刚打印出来的电文递给你。纸还是热的。）'),
    l('emilio', '你看最后一句。'),
    l('thomas', '风大，天线晃。这破观察哨我蹲三天了，蚊子多得遮天蔽日。你们炮塔里有没有人带香茅油？', {
      variant: 'radio',
    }),
    l('player', '……'),
    l('emilio', '他每次都这样。正式报告后面跟两句废话。'),
    l('emilio', '不过他报得准。'),
    l('player', '你和他很熟？'),
    l('emilio', '没见过。只知道他是石桥镇人，和卡洛斯是老乡。他父亲在南边首府教书。'),
    l('player', '首府？'),
    l('emilio', '阿尔塔米拉。战前过去的。'),
    n('（他说完，把电文收进抽屉，动作很轻。）'),
  ],
}

export const HOSPITAL_BRIEFING: Script = {
  id: 'hospitalBriefing',
  lines: [
    n('（演习结束后不到半小时，电台又响了。）'),
    l('emilio', '新命令。演戏继续。目标：石桥镇东侧。高爆弹。立即执行。'),
    l('alvaro', '阿德里安，标绘。'),
    n('（中尉把命令纸压在标绘桌的铜尺下面。）'),
    l('carlos', '石桥镇东侧……'),
    l('alvaro', '有问题？'),
    l('carlos', '没有。先标吧。'),
  ],
}

export const HOSPITAL_INTERCEPT: Script = {
  id: 'hospitalIntercept',
  lines: [
    l('carlos', '等等。这个坐标……'),
    l('alvaro', '怎么？'),
    l('carlos', '我记得这里是一家医院呀，是不是坐标给错了？'),
    n('（标绘桌边安静了一瞬。）'),
    l('alvaro', '医院？'),
    l('carlos', '对，我是本地人，这个坐标附近有一家医院，错不了。'),
    l('alvaro', '埃米利奥，复核坐标。'),
    l('emilio', '发报中。'),
    n('（电台滴滴答答响了一阵。）'),
    l('emilio', '回复：坐标无误。'),
    l('alvaro', '卡洛斯，你确定没记错？'),
    l('carlos', '没错。那家医院我小时候经常去。'),
    n('（中尉沉默了几秒。）'),
    l('alvaro', '露西亚，你先出去。'),
    l('lucia', '……是，中尉。'),
    n('（露西亚离开了。中尉走向电台。）'),
    l('alvaro', '前线指挥部，这里是铁巢。射击坐标请求二次确认。'),
    n('（他听了一会儿。电话那头的声音很轻，听不清。）'),
    l('general', '没错，执行。', { variant: 'radio' }),
    n('（中尉放下听筒，回到标绘桌前。）'),
    l('alvaro', '确认无误。开火。'),
    l('carlos', '可是——'),
    l('alvaro', '是蒙特罗将军亲自下达的命令。没有可是。开火。'),
  ],
}

export const NIGHT_INTRO: Script = {
  id: 'nightIntro',
  lines: [
    n('（当晚，露西亚又来了一次。）'),
    n('（她没有说话，只把一份报纸放在桌上。）'),
    l('lucia', '……'),
    n('（然后她走了。）'),
  ],
}

export const CHAT_SCRIPTS = {
  alvaro: CHAT_ALVARO,
  carlos: CHAT_CARLOS,
  lucia: CHAT_LUCIA,
  emilio: CHAT_EMILIO,
} as const
