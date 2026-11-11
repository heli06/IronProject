import type { Script, ScriptLine, SpeakerId } from '../game/types'

const line = (speaker: SpeakerId, text: string, variant?: ScriptLine['variant']): ScriptLine => ({
  speaker,
  text,
  ...(variant ? { variant } : {}),
})

const narrator = (text: string) => line('narrator', text, 'narration')

export function chapter6LuciaNight(mariaAlive: boolean): Script {
  return {
    id: 'chapter6-lucia-night',
    lines: [
      narrator('（炮塔内部。深夜。你避开了上尉的视线，在角落房间里和露西亚会面。）'),
      line('lucia', '阿德里安。有件事我要向你坦白。我是利伯塔人民抵抗组织的人。'),
      line('player', '你为什么会加入……'),
      line('lucia', '我也没想过我会加入。原本我以为我会和平地在军队工作，然后和平地退休。'),
      line('lucia', '但是将军发动了战争，这一切都不可能了。'),
      line('lucia', '你比我更清楚，这段时间，将军干了什么，王国军队干了什么，铁巢又干了什么。'),
      narrator('（她停了一下。）'),
      line('lucia', '我今天来，不是求你帮我。是求你帮那些还活着的人。'),
      line('lucia', '阿尔登和卡冈的联军将要围攻利伯塔的首府，阿尔塔米拉。你们铁巢炮组肯定也会参战。'),
      line('lucia', '阿尔塔米拉现在挤满了难民。避难所根本容不下这么多人。你的重炮只要开火，必将生灵涂炭。'),
      line('player', '……'),
      line('lucia', '将军的野心，会停留在占领利伯塔之后吗？不会的。战争只会继续下去。也许是推翻国王的内战，也许是卡冈。'),
      line('lucia', '但我们还有机会阻止这一切。有一支利伯塔的渗透小队已经抵达附近。'),
      line('lucia', '只要你明晚8点打开炮塔侧门，我们就会潜入，控制铁巢。铁巢炮组足够毁灭将军的野心。'),
      ...(mariaAlive
        ? [
            line('lucia', '卡洛斯的妹妹现在在安全的地方。是我们的人接应的。'),
          ]
        : [
            line('lucia', '卡洛斯死了。他妹妹也没能活下来。'),
          ]),
      line('lucia', '我知道这是要命的事。所以我不强迫你。'),
      line('lucia', '救人还是杀人，都在你一念之间。愿神指引你我都做出正确的选择。'),
      narrator('（露西亚离开了。）'),
    ],
  }
}

export const CHAPTER6_COMMAND: Script = {
  id: 'chapter6-command',
  lines: [
    line('emilio', '最高统帅部命令。'),
    line('alvaro', '念。'),
    line('emilio', '总攻定于今夜十二时。铁巢炮组配合卡冈帝国部队及我军地面部队，对利伯塔首府阿尔塔米拉发起最终攻击。'),
    line('emilio', '铁巢任务：对首府城区加固建筑群实施破坏射击，消除装甲部队沿主干道突击之物理障碍。'),
    line('emilio', '唯一要求：彻底摧毁。'),
    line('emilio', '命令完毕。'),
    narrator('（阿尔瓦罗接过打印纸，看了一遍，递给了你。）'),
    line('alvaro', '阿德里安。提前把坐标算好。十二点一到，准时开火。'),
    narrator('（你扫了一遍报文。需要摧毁的建筑群数量之多，覆盖了大半个首府城区。）'),
    narrator('（等这场战争结束，阿尔塔米拉可以说就不存在了。）'),
    line('alvaro', '都听到了。今夜十二点，总攻。这是我们最后一战。'),
    line('alvaro', '现在，请各位好好休息，养精蓄锐。然后，结束这场战争。'),
  ],
}

export const CHAPTER6_NO_LUCIA_COMMAND: Script = {
  id: 'chapter6-no-lucia-command',
  lines: [
    narrator('（炮塔里没有多余的谈话。）'),
    line('emilio', '最高统帅部命令。'),
    line('alvaro', '念。'),
    line('emilio', '总攻定于今夜十二时。铁巢炮组配合卡冈帝国部队及我军地面部队，对利伯塔首府阿尔塔米拉发起最终攻击。'),
    line('emilio', '铁巢任务：对首府城区加固建筑群实施破坏射击，消除装甲部队沿主干道突击之物理障碍。'),
    line('emilio', '唯一要求：彻底摧毁。'),
    line('emilio', '命令完毕。'),
    narrator('（阿尔瓦罗把命令递给你，没有多说。）'),
    line('alvaro', '提前把坐标算好。十二点一到，准时开火。'),
    line('alvaro', '今夜十二点，总攻。这是我们最后一战。'),
    line('alvaro', '好好休息，养精蓄锐。然后，结束这场战争。'),
  ],
}

export const CHAPTER6_UPRISING: Script = {
  id: 'chapter6-uprising',
  lines: [
    narrator('（夜间。埃米利奥在电台旁，偷听民间的音乐广播频道。新装填手在床位上睡觉，上尉也窝在座位上打盹。）'),
    narrator('（你溜到炮塔侧门，拧开了锁。）'),
    narrator('（露西亚推着一辆比往常大不少的车，等在门口。见你开门，她闪过一抹欣喜，掀开车上的布帘。）'),
    narrator('（数名全副武装的利伯塔士兵从推车里跳出。）'),
    narrator('（在你的带领下，他们顺利到达控制室。可能是战场的危险直觉唤醒了上尉，他突然从座位上站起，但为时已晚。）'),
    narrator('（在他拔出手枪前，利伯塔士兵的枪口已经对准了他。）'),
    narrator('（阿尔瓦罗扫视一圈在场众人，目光锁定了你，看得你有点浑身发毛。）'),
    line('alvaro', '阿德里安。好小子。没想到你也能干出这种事情。'),
    line('player', '上尉，这是我良心做出的选择。'),
    line('lucia', '上尉，我们不想伤人。我们只需要铁巢。'),
    line('alvaro', '你知道这是什么行为。叛变。通敌。'),
    line('lucia', '我当然知道。'),
    narrator('（她往前走了一步。）'),
    line('lucia', '上尉，你忘了你是为什么升官了吗？你替将军轰炸了一家医院。这一路走来，你就这么心安理得吗？'),
    line('lucia', '卡洛斯死了，你亲手开的枪。他妹妹在圣安东也……你真的相信轰平了阿尔塔米拉，战争就会结束？'),
    line('alvaro', '我是军人。我的职责是执行命令。'),
    line('lucia', '你首先是人！你不能就这样去当一个屠夫！'),
    narrator('（阿尔瓦罗沉默不语。）'),
    line('lucia', '阿德里安，这里应该就你最了解上尉。就由你来审判上尉吧。'),
  ],
}

export const CHAPTER6_UPRISING_DEFENSE: Script = {
  id: 'chapter6-uprising-defense',
  lines: [
    narrator('（控制室里短暂地安静下来。随后，远处的炮声压过了电台的杂音。）'),
    line('emilio', '我们这里的情况似乎被王国军队察觉了。'),
    line('emilio', '王国军炮兵阵地和步兵单位开始向铁巢开火。'),
    line('lucia', '铁巢装甲厚，短时间内撑得住。但不能一直挨打。'),
    line('player', '可是附近王国军队太多，我们也不可能都消灭他们。'),
    line('lucia', '只要能捉住将军，一切都解决了。'),
    line('lucia', '埃米利奥，用这个频段联络利伯塔观察哨。他们会锁定将军指挥所的。'),
    line('emilio', '正在调整频段，稍等。'),
    line('emilio', '利伯塔观察哨联络上了。他们锁定了将军的指挥所。但是指挥所的防守兵力很强大。'),
    line('lucia', '三发催泪弹。把指挥所里的人逼出来。利伯塔突击小队会趁乱突入。'),
    line('lucia', '快。我们没有多少时间。'),
  ],
}

export function chapter6UprisingAftermath(luciaPresent: boolean): Script {
  const responder = luciaPresent ? 'lucia' : 'player'
  return {
    id: 'chapter6-uprising-aftermath',
    lines: [
      narrator('（打完催泪弹后，你们在炮塔内坐等突击小队行动结果。）'),
      line('emilio', '收到利伯塔突击小队通讯。'),
      line(responder, '结果如何？'),
      line('emilio', '他们成功控制将军及指挥部主要成员。在他们胁迫下，将军已经下令所有王国军队停止开火。'),
      narrator('（炮塔外的炮声稀疏下来，然后停了。）'),
      line('emilio', '又收到一封。是王室军事监察处的。'),
      line('emilio', '王室军事监察处即日起临时接管前线指挥权。所有部队原地待命，不得主动开火。等待国王陛下进一步指示。'),
      line(responder, '将军被俘，国王的人顶上来了。这也在预料之中。'),
      line(responder, '无论最终结果如何，阿尔塔米拉可以度过一个安稳的夜晚了。'),
    ],
  }
}

export const CHAPTER6_SOLO_ORDER: Script = {
  id: 'chapter6-solo-order',
  lines: [
    narrator('（11:55。炮塔里的钟声很轻，像是怕惊动什么。）'),
    line('alvaro', '阿德里安。做好开火准备。'),
    line('alvaro', '十二点一到，按总攻清单打。'),
    narrator('（你看着火控台上的方格纸。阿尔塔米拉的地图铺在上面，密密麻麻的建筑群被红笔圈了起来。）'),
  ],
}

export const CHAPTER6_SOLO_REFUSAL: Script = {
  id: 'chapter6-solo-refusal',
  lines: [
    line('player', '不，长官。这次的命令我不能执行。'),
    line('alvaro', '……你说什么？'),
    line('player', '上尉，想想我们做过的事情。军人以服从命令为天职，但军人也不应该是挥刀向平民的屠夫。'),
    line('alvaro', '阿德里安，战争快结束了。你也好我也好，都不应该倒在黎明之前。'),
    narrator('（你注意到阿尔瓦罗的手正慢慢摸向手枪。）'),
  ],
}

export const CHAPTER6_SOLO_PISTOL: Script = {
  id: 'chapter6-solo-pistol',
  lines: [
    narrator('（你先一步掏出了枪。你第一次从阿尔瓦罗脸上看到惊讶的神情。）'),
    line('alvaro', '你怎么会有枪？这个炮组应该只有我有枪。'),
    line('player', '这是卡洛斯的。他明明私藏了一把，却没用上。'),
    line('alvaro', '你打算开枪打我吗？'),
    line('player', '我不想。但我要你离开铁巢。'),
    line('alvaro', '然后呢？将军会派别人来。会有第二台铁巢，第三台。你挡得了一时，挡不了一世。'),
    line('player', '那也比什么都不做强。长官，卡洛斯死的时候，我没能拦住你。这一次我能。'),
    narrator('（阿尔瓦罗的手仍然在试图摸枪。）'),
    line('player', '别动。'),
    line('alvaro', '阿德里安，你不敢开枪。你的手只会画图，不会开枪。'),
    line('player', '别动！'),
    line('alvaro', '要么你死，要么我死。'),
  ],
}

export const CHAPTER6_NO_PISTOL: Script = {
  id: 'chapter6-no-pistol',
  lines: [
    narrator('（你试图制服阿尔瓦罗，但他掏枪的速度更快。）'),
    narrator('（伴随几声枪响，你的身体不受控制地瘫软下去。）'),
    narrator('（黑暗和血色很快就充斥了你的视野……）'),
  ],
}

export const CHAPTER6_SOLO_CONTACT: Script = {
  id: 'chapter6-solo-contact',
  lines: [
    narrator('（枪声在铁壳子里回荡。阿尔瓦罗倒在座位旁，手还摸着自己的枪。）'),
    line('emilio', '……阿德里安？'),
    line('player', '联络利伯塔人。告诉他们，铁巢不会成为将军的刽子手。'),
    line('emilio', '……让我搜索一下利伯塔人的频段……搜索到了，你真要发？'),
    line('player', '发。'),
    narrator('（埃米利奥沉默了几秒，然后开始发报。）'),
    narrator('（控制室里短暂地安静下来。随后，远处的炮声压过了电台的杂音。）'),
    line('emilio', '我们这里的情况似乎被王国军队察觉了。'),
    line('emilio', '王国军炮兵阵地和步兵单位开始向铁巢开火。'),
    line('emilio', '铁巢装甲很厚，但也不能一直挨打。'),
    line('player', '再等等。看看利伯塔人有没有办法。'),
    line('emilio', '利伯塔观察哨联络上了。他们锁定了将军的指挥所。但是指挥所的防守兵力很强大。'),
    line('emilio', '他们要求我们往指定坐标发射3发催泪弹，把指挥所里的人逼出来。利伯塔突击小队会趁乱突入。'),
    line('emilio', '接下来就看你了。在铁巢被击毁前，把催泪弹打出去。'),
  ],
}

export const CHAPTER6_SOLO_CONTACT_NO_LUCIA: Script = {
  id: 'chapter6-solo-contact-no-lucia',
  lines: [
    narrator('（枪声在铁壳子里回荡。阿尔瓦罗倒在座位旁，手还伸向自己的枪。）'),
    line('player', '联络利伯塔人。告诉他们，铁巢不会成为将军的刽子手。'),
    line('emilio', '……让我搜索一下利伯塔人的频段……搜索到了，你真要发？'),
    line('player', '发。'),
    narrator('（埃米利奥沉默了几秒，然后开始发报。）'),
    narrator('（控制室里短暂地安静下来。随后，远处的炮声压过了电台的杂音。）'),
    line('emilio', '我们这里的情况似乎被王国军队察觉了。'),
    line('emilio', '王国军炮兵阵地和步兵单位开始向铁巢开火。'),
    line('emilio', '铁巢装甲很厚，但也不能一直挨打。'),
    line('player', '再等等。看看利伯塔人有没有办法。'),
    line('emilio', '利伯塔观察哨联络上了。他们锁定了将军的指挥所。但是指挥所的防守兵力很强大。'),
    line('emilio', '他们要求我们往指定坐标发射3发催泪弹，把指挥所里的人逼出来。利伯塔突击小队会趁乱突入。'),
    line('emilio', '接下来就看你了。在铁巢被击毁前，把催泪弹打出去。'),
  ],
}

export const CHAPTER6_ROYAL_AFTERMATH: Script = {
  id: 'chapter6-royal-aftermath',
  lines: [
    narrator('（催泪弹发射后。炮塔内部。埃米利奥在电台旁，突然停下手里的活，把耳机按紧。）'),
    line('emilio', '截获一段加密通讯。'),
    line('alvaro', '哪来的？'),
    line('emilio', '频率有点奇怪。似乎是王室军事监察处常用的频率。'),
    line('alvaro', '能破译吗？'),
    line('emilio', '我试试。'),
    narrator('（他戴上耳机，手指在键盘上敲了一阵。炮塔里只有静电噪声和按键声。）'),
    narrator('（过了一会儿。）'),
    line('emilio', '解出一部分……是利伯塔守军和王室军事监察处的通讯。'),
    line('emilio', '守军指挥官在问：“是否愿意谈判。”'),
    line('emilio', '王室军事监察处回复：“停止抵抗，开城。'),
    line('emilio', '王室保证守军人身安全，城市不受破坏。”'),
    line('alvaro', '守军还有再回复吗？'),
    line('emilio', '通讯一直在进行，不过剩下的部分一时难以解密。但既然还在通讯，应该是在讨价还价。'),
    line('player', '看来王室打算绕过将军，和平地收复首府。'),
    line('alvaro', '我们刚刚发射的催泪弹落在他们指挥所门口。他们知道下一发可以是HE。监察处是既给了他们警告，也给了他们台阶。'),
    line('player', '那看来……是不用打仗了？'),
    line('alvaro', '不要多想。继续待命，做好我们应该做的。'),
    narrator('（过了一会儿。）'),
    line('emilio', '新电文。最高统帅部。'),
    line('alvaro', '念。'),
    line('emilio', '蒙特罗将军被召回国述职。所有部队原地待命，等待进一步命令。'),
    narrator('（炮塔里安静了几秒。）'),
    line('alvaro', '大家去休息吧。'),
    line('player', '不用再待命了？'),
    line('alvaro', '不用了。仗打不起来了。'),
    narrator('（你看到阿尔瓦罗放松地去新烧了一壶咖啡，隐约听他说了什么：“这样就是最好的。”）'),
  ],
}

export const CHAPTER6_CONFLICT: Script = {
  id: 'chapter6-conflict',
  lines: [
    line('emilio', '电报。王室军事监察处。'),
    line('alvaro', '念。'),
    line('emilio', '“铁巢炮组立即停止执行最高统帅部关于炮击首府建筑群的命令。'),
    line('emilio', '改为向首府城区 G5 位置——利伯塔守军指挥所——发射催泪弹一发。'),
    line('emilio', '重复，停止执行原命令，改为发射催泪弹。王室军事监察处。”'),
    narrator('（大家都愣了下神。）'),
    line('alvaro', '王室军事监察处。'),
    line('emilio', '是。'),
    narrator('（阿尔瓦罗还没开口，电台又响了，这次更急。）'),
    line('emilio', '第二封。最高统帅部。'),
    line('alvaro', '念。'),
    line('emilio', '“铁巢炮组执行原定命令，立即开火，摧毁首府建筑群。不得延误。奥克塔维奥·蒙特罗。”'),
    narrator('（炮塔里彻底安静了。新装填手表情有些茫然。埃米利奥看着阿尔瓦罗。）'),
    line('alvaro', '……两封。一封让停，一封让打。'),
    line('emilio', '是。发报时间间隔不到一分钟。'),
    narrator('（阿尔瓦罗沉默了几秒。）'),
    line('alvaro', '埃米利奥。向上级汇报命令冲突。请求裁决。'),
    line('emilio', '发哪边？'),
    line('alvaro', '两边都发。问将军，王室军事监察处下了停止命令，是否确认继续执行。'),
    line('alvaro', '问王室军事监察处，将军下了开火命令，是否确认停止。'),
    narrator('（埃米利奥发报。炮塔里等着。时钟指向11:57。）'),
    narrator('（电台响了。）'),
    line('emilio', '将军回电：“王室军事监察处无权干预前线作战指挥。执行原定命令。立即开火。”'),
    narrator('（过了一会儿。）'),
    line('emilio', '王室军事监察处回电：“将军无权绕过王室监察系统下达最终打击命令。停止执行，改为发射催泪弹。”'),
    narrator('（11:58。阿尔瓦罗看着你。）'),
    line('alvaro', '标绘手。两封命令，一封让打，一封让停。我作为炮长，必须选一个执行。'),
    line('alvaro', '你选哪个。'),
    line('player', '我选？'),
    line('alvaro', '你负责输入方格编号，你来决定炮弹的落点吧。'),
  ],
}

export const CHAPTER6_ALVARO_BOUND: Script = {
  id: 'chapter6-alvaro-bound',
  lines: [
    narrator('（士兵上前把阿尔瓦罗绑在座椅上。阿尔瓦罗没有反抗。）'),
    line('lucia', '好。控制炮塔。'),
    line('alvaro', '……阿德里安。'),
    narrator('（他没有再说下去。）'),
  ],
}

export const CHAPTER6_ALVARO_KILLED: Script = {
  id: 'chapter6-alvaro-killed',
  lines: [
    narrator('（露西亚愣了一下，然后朝士兵点了点头。）'),
    narrator('（士兵开枪。阿尔瓦罗倒在座位上。）'),
    line('lucia', '……控制炮塔。'),
  ],
}

export const CHAPTER6_ALVARO_WITNESS: Script = {
  id: 'chapter6-alvaro-witness',
  lines: [
    line('player', '上尉，感谢这段时间你对我的照顾。现在我也想救你一次。'),
    line('player', '请通电全国，以你的名义宣布铁巢炮组拒绝向平民区开火，拒绝去满足将军的野心。'),
    line('player', '愿我们还能得到救赎。'),
    line('alvaro', '……谢谢你，阿德里安。你说得对。就按你说的做吧。'),
    narrator('（阿尔瓦罗走到电台前，亲自拍出了一封电报：铁巢拒绝执行最终命令。原因：命令违反战争法关于平民保护条款。）'),
  ],
}
