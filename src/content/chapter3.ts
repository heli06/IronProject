import type { Script, ScriptLine, SpeakerId } from '../game/types'

const line = (speaker: SpeakerId, text: string, variant?: ScriptLine['variant']): ScriptLine => ({
  speaker,
  text,
  ...(variant ? { variant } : {}),
})

const narrator = (text: string) => line('narrator', text, 'narration')

export const CHAPTER3_WAKE: Script = {
  id: 'chapter3-wake',
  lines: [
    line('unknown', '阿德里安。醒醒。'),
    line('unknown', '快醒醒！'),
    narrator('（你迷迷糊糊地睁开眼，但一道手电筒的强光又晃得你忍不住闭眼。阿尔瓦罗正举着手电筒蹲在你的床边。）'),
    line('alvaro', '卡洛斯呢？'),
    narrator('（你转头看旁边的床位。空空如也。）'),
    line('player', '……不知道。'),
    narrator('（阿尔瓦罗伸手摸了一下卡洛斯的床铺。）'),
    line('alvaro', '还是温的，没走远。你穿上鞋，跟我来。'),
    line('player', '是，长官！'),
    line('alvaro', '小声点！你想把所有人都喊醒吗？！'),
    line('player', '……对不起，长官。好的，长官。'),
    narrator('（你跟着他往炮塔外层走。快到大门口的时候，阿尔瓦罗的手电筒锁定了一个蹲在门边的影子。）'),
    narrator('（卡洛斯背对着你们，正拿着一把扳手撬锁。）'),
  ],
}

export const CHAPTER3_CONFRONTATION: Script = {
  id: 'chapter3-confrontation',
  lines: [
    line('alvaro', '卡洛斯。'),
    narrator('（卡洛斯的手停住了。他慢慢转过头。）'),
    line('alvaro', '站起来。'),
    narrator('（卡洛斯站起来，手里还攥着那把扳手。）'),
    line('carlos', '上尉。我……'),
    line('alvaro', '要不是我每天记得给炮塔上锁，你就真完蛋了。你知道这是什么行为吗？'),
    line('carlos', '我想去看妹妹。我和你请假五次了，可每次都被驳回。你让我还能怎么办？'),
    line('alvaro', '所以你要当逃兵。'),
    line('carlos', '我曾经以为参军是光荣的。可我们都干了什么？炮击医院！炮击居民区！炮击商船！这都是为了将军自己的野心！'),
    line('alvaro', '这不是一个士兵应该去思考的问题，卡洛斯。战争总不会让所有人都如意，复杂的问题就让将军和国王去考虑。'),
    line('carlos', '……'),
    line('alvaro', '听我的，卡洛斯，回床位，睡一觉。等战事缓和，我会批准你的请假申请。'),
    line('carlos', '……不。'),
    line('alvaro', '别这样，卡洛斯。你是一个好士兵。就让今晚的闹剧在这里结束。我会当做这一切都没发生。'),
    line('carlos', '上尉，我的良心不允许我继续战斗。我们已经沾染了太多鲜血，神会审判我们的。'),
    narrator('（阿尔瓦罗掏出手枪。）'),
    line('alvaro', '卡洛斯·鲁伊斯。你试图战时擅离岗位。根据战时条例，我有权当场执行军法。我最后警告你一次，回到床位。'),
    narrator('（卡洛斯转头看向你。）'),
    line('carlos', '眼镜，我妹妹的事情就拜托你了。'),
    line('alvaro', '卡洛斯！不要犯傻！'),
    narrator('（卡洛斯攥紧扳手，朝阿尔瓦罗冲了过去。）'),
  ],
}

export const CHAPTER3_AFTERMATH: Script = {
  id: 'chapter3-aftermath',
  lines: [
    narrator('（卡洛斯倒在阿尔瓦罗脚边，身体还在抽搐。）'),
    line('alvaro', '阿德里安，去拿急救包。'),
    narrator('（你边跑边回想急救包放哪儿了，路上和另一个人影撞个正着。）'),
    line('emilio', '阿德里安，发生什么了？'),
    line('player', '卡洛斯，他……你去问上尉吧，我先找急救包。'),
    narrator('（你终于找到急救包返回。阿尔瓦罗和埃米利奥都用手按着卡洛斯的伤口。）'),
    narrator('（阿尔瓦罗夺过急救包，给卡洛斯包扎。但涌出的鲜血还是渐渐铺满了地面。）'),
    narrator('（不知过了多久。阿尔瓦罗摇了摇头，站了起来，似乎是放弃了。）'),
    line('alvaro', '埃米利奥。去向上级发报。卡洛斯·鲁伊斯，战时擅离岗位，拒绝听从警告，被当场执行军法。请求派出队伍转运尸体。'),
    line('emilio', '……是。'),
    line('alvaro', '阿德里安。你把这里打扫干净。卡洛斯的遗物你也替他整理下。'),
    line('player', '好的，长官。'),
    narrator('（你回到卡洛斯的铺位。你还是难以相信目睹的事实。）'),
    narrator('（热情友善的卡洛斯，会给你起绰号的卡洛斯，就这么走了。）'),
    narrator('（你茫然地收拾卡洛斯的遗物。当整理到他的工具箱，你发现——）'),
    narrator('（里面竟然藏了一把手枪。这不是部队给配的，应该是私藏的。）'),
    narrator('（可能卡洛斯逃走得太匆忙，竟然没带上它。不然也许就是另一个结局了。）'),
    narrator('（你要将这把手枪私藏，还是上交给上尉？）'),
  ],
}

export const CHAPTER3_DAY: Script = {
  id: 'chapter3-day',
  lines: [
    narrator('（第二天白天。收尸队运走了卡洛斯的尸体，顺手给现场做了清理。）'),
    narrator('（清理工作十分高效。长期以来脏兮兮的炮塔竟然因此变得整洁不少。）'),
    narrator('（当天晚些时候，露西亚照例来送军需——）'),
    line('lucia', '你们什么时候搞了大扫除了？一直以为你们都是一群邋遢鬼。'),
    line('lucia', '卡洛斯在吗？帮他带了一款新的止痛药。这次应该是合规的。'),
  ],
}

export const CHAPTER3_LUCIA_TRUTH: Script = {
  id: 'chapter3-lucia-truth',
  lines: [
    line('lucia', '神啊，怎么会……'),
    narrator('（她沉默了一会儿，没有再看你。）'),
    line('lucia', '……这是今天的报纸。'),
  ],
}

export const CHAPTER3_LUCIA_SILENCE: Script = {
  id: 'chapter3-lucia-silence',
  lines: [
    line('lucia', '又不说话。我问别人去。'),
    narrator('（她转身要走，又停在门口。）'),
    line('lucia', '……这是今天的报纸。'),
  ],
}
