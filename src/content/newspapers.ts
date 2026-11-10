import pressKing from '../../assets/images/press-king.webp'
import pressIronNest from '../../assets/images/press-iron-nest.webp'

export type PaperBlockKind = 'lead' | 'body' | 'brief' | 'photo' | 'ad' | 'notice'

export interface PaperBlock {
  kind: PaperBlockKind
  title?: string
  paragraphs?: string[]
  caption?: string
  kicker?: string
}

export interface NewspaperData {
  id:
    | 'daily'
    | 'night'
    | 'stAnton'
    | 'stAntonAftermath'
    | 'straitIncident'
    | 'chapter3'
    | 'chapter4Both'
    | 'chapter4Careful'
    | 'chapter5'
    | 'endingCelebrated'
    | 'endingConquered'
    | 'endingUprising'
  masthead: string
  edition: string
  date: string
  headline: string
  deck: string
  photo?: string
  stamp?: string
  credit?: string
  footer?: string
  blocks: PaperBlock[]
}

export const DAILY_PAPER: NewspaperData = {
  id: 'daily',
  masthead: '阿尔登日报',
  edition: '前线版 · 第 114 期',
  date: '王历四十七年 九月 十二日',
  headline: '国王陛下巡视南方边境 称和平仍是王国最宝贵的财富',
  deck: '陛下在石桥镇停留半日，参观集市与地方学校，未就边境局势发表进一步评论。',
  photo: pressKing,
  stamp: '前线版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '石桥镇，九月十一日——国王陛下昨日抵达石桥镇，开始对南方边境为期三日的巡视。这是陛下今年第二次离开首都。',
        '上午，陛下在地方官员陪同下参观了石桥镇集市，并向聚集在街道两侧的民众挥手致意。随行人员称，陛下“精神矍铄”，在集市上停留了约半小时，询问了今年小麦与腌菜的收成。',
        '下午，陛下前往镇外的一所地方学校，旁听了半节课。离开前，陛下对随行记者说：“和平仍是王国最宝贵的财富。”除此之外，陛下未就边境局势发表进一步评论。',
        '据宫务处消息，陛下将在巡视结束后返回首都，并主持秋季的宫廷会议。',
      ],
    },
    {
      kind: 'photo',
      caption: '国王陛下官方肖像。',
    },
    {
      kind: 'body',
      title: '蒙特罗将军在南部边境视察部队',
      kicker: '军事',
      paragraphs: [
        '南部边境，九月十一日——奥克塔维奥·蒙特罗将军于昨日抵达南部边境，视察驻防部队与前沿观察哨。这是蒙特罗将军本月第二次前往边境。',
        '在视察中，蒙特罗将军检阅了装甲部队与炮兵阵地，并听取了关于边境防务的汇报。将军在讲话中再次提到“恢复旧疆域”与“完成统一大业”，称王国“不能再把安全寄托在邻国的善意上”。',
        '陆军部未就将军讲话中的具体部署作出说明。观察家指出，蒙特罗将军此次视察的路线经过多个新近增援的据点，其篇幅与规格均超过国王陛下巡视北方的报道。',
        '蒙特罗将军在离开前与士兵共进午餐。据在场人员描述，将军“话不多，但对士兵的提议听得很仔细”。',
      ],
    },
    {
      kind: 'brief',
      title: '边境贸易关税调整',
      paragraphs: [
        '石桥镇——陆军部与财政部联合发布公告，自下月起，边境商队通行费用上调两成。公告称，此举是为了“加强边境管理与基础设施维护”。',
        '石桥镇商会的几名商人表示，新的费用将增加南北之间的小宗贸易成本。公告未说明调整将持续多久。',
      ],
    },
    {
      kind: 'ad',
      title: '石桥镇钟表行',
      paragraphs: [
        '修表 · 配钥匙 · 收购旧钟',
        '地址：石桥镇集市东街 7 号',
        '营业时间：每日上午八时至下午五时',
      ],
    },
    {
      kind: 'notice',
      title: '北岭支线检修通知',
      paragraphs: [
        '北岭支线每日一班列车因线路检修，暂停两日。恢复时间另行通知。',
      ],
    },
    {
      kind: 'notice',
      title: '今日天气',
      paragraphs: ['北陆大部多云，午后有短时阵雨。夜间偏北风，气温下降。'],
    },
  ],
}

export const NIGHT_PAPER: NewspaperData = {
  id: 'night',
  masthead: '阿尔登日报',
  edition: '晚间版 · 第 115 期',
  date: '王历四十七年 九月 十二日',
  headline: '利伯塔武装分子炮击石桥镇医院，王国提出正式抗议',
  deck: '陆军部称袭击“严重违反停火协议精神”，伤亡情况正在统计中。',
  photo: pressIronNest,
  stamp: '号外',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '石桥镇，九月十二日——当日下午，利伯塔武装分子向石桥镇外围居民区发动炮击，一所医院被击中，周边民居受损。王国陆军部已向利伯塔方面提出正式抗议，称此举“严重违反停火协议精神”，并保留进一步回应的权利。',
        '伤亡情况正在统计中。陆军部发言人强调：“王国方面没有任何军事目标位于该区域，这是一次针对平民的蓄意攻击。”',
        '本报记者在现场看到，医院主楼的一侧墙体坍塌，救援人员正在废墟中搜寻。附近居民已被转移至镇内的临时安置点。',
        '截至发稿时，利伯塔方面尚未作出回应。',
      ],
    },
    {
      kind: 'body',
      title: '国王陛下致电慰问石桥镇伤者',
      kicker: '王室',
      paragraphs: [
        '石桥镇——国王陛下当日致电石桥镇地方官员，对在炮击中受伤的平民表示慰问，并要求“全力救治，妥善安置”。',
        '电文全文将在明日刊登。宫务处表示，陛下对袭击事件“深感痛心”，并已指示陆军部彻查。',
        '这是国王陛下本月第二次就边境事件发表公开表态。上一次是在蒙特罗将军视察南部边境之后。',
      ],
    },
    {
      kind: 'body',
      title: '“王庭之盾”：铁巢的战略价值',
      kicker: '军事评论',
      paragraphs: [
        '本报军事观察员评论。自铁巢部署边境以来，其威慑作用已日益显现。作为王国陆军最重型的地面火力平台，铁巢的存在本身即是对任何潜在挑衅者的有力回应。',
        '观察家指出，铁巢的部署位置经过精心选择，可覆盖边境多个关键区域。陆军部未就铁巢的具体部署细节发表评论。',
        '在昨日的袭击发生后，铁巢的部署再次成为舆论关注的焦点。有读者致电本报，询问铁巢是否会参与后续的边境行动。陆军部对此不予置评。',
      ],
    },
    {
      kind: 'photo',
      caption: '铁巢部署资料照片。',
    },
    {
      kind: 'brief',
      title: '石桥镇集市暂停',
      paragraphs: [
        '石桥镇集市因安全原因暂停，恢复时间另行通知。',
        '原定于本周举行的秋季牲畜交易会一并取消。',
      ],
    },
    {
      kind: 'notice',
      title: '本报启事',
      paragraphs: [
        '本报随军记者已抵达石桥镇，后续报道将陆续发回。',
      ],
    },
  ],
}

export const ST_ANTON_PAPER: NewspaperData = {
  id: 'stAnton',
  masthead: '阿尔登日报',
  edition: '圣安东版 · 第 116 期',
  date: '王历四十七年 九月 十七日',
  headline: '圣安东恢复秩序',
  deck: '阿尔登军队推进顺利，利伯塔势力向南撤离',
  stamp: '圣安东版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '圣安东，九月十七日——阿尔登军队昨日进入圣安东，恢复该地区秩序。利伯塔方面在短暂接火后向南撤离。行动中，铁巢炮组对敌方阵地实施了精确打击，有效削弱了利伯塔方面的防御能力。',
        '目前圣安东部分地区供电中断，市政厅正在抢修。军方发出通告，如遇生活困难可前往临时安置点。',
      ],
    },
    {
      kind: 'body',
      title: '广场庆祝晚会举行，蒙特罗将军发表演说',
      paragraphs: [
        '当晚22时，城中心广场举行庆祝晚会。奥克塔维奥·蒙特罗将军出席并发表演说，称圣安东的回归是“恢复旧疆域进程中值得纪念的一夜”。演说结束后，铁巢炮组向广场上空发射礼花弹，部队官兵与到场居民共同观看了礼花。',
      ],
    },
    {
      kind: 'brief',
      paragraphs: ['铁巢炮组获最高统帅部嘉奖。炮长阿尔瓦罗·德·拉·塞尔纳晋升上尉。'],
    },
    {
      kind: 'brief',
      paragraphs: ['圣安东市政厅提醒：近期供水管道检修，部分街区水压偏低。请居民提前储水。'],
    },
  ],
}

export const ST_ANTON_AFTERMATH_PAPER: NewspaperData = {
  id: 'stAntonAftermath',
  masthead: '阿尔登日报',
  edition: '圣安东版 · 第 117 期',
  date: '王历四十七年 九月 二十二日',
  headline: '圣安东外围战事暂歇',
  deck: '陆军部称部队进行休整与补给，将按计划继续南进',
  stamp: '圣安东版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '据陆军部发布的公报，圣安东攻克后，部队已在该城外围暂停推进，进行休整与补给。公报将此次停顿称为“计划内的战术调整”，并称各部队将在补给完成后继续南进。',
      ],
    },
    {
      kind: 'body',
      title: '王国使节抵达卡冈',
      paragraphs: [
        '外交部确认，王国使节已抵达卡冈帝国首都，将进行数日会谈。外交部声明称，双方已开始讨论“共同关切的事项”，未透露具体内容。',
      ],
    },
    {
      kind: 'body',
      title: '宫廷关注圣安东重建',
      paragraphs: [
        '宫务处消息称，国王已就圣安东重建事宜发出指示，要求军方“在恢复秩序的同时，尽力保护平民生活与历史建筑”。消息称，国王将亲自过问重建资金调配。',
      ],
    },
    {
      kind: 'body',
      title: '蒙特罗视察圣安东',
      paragraphs: [
        '奥克塔维奥·蒙特罗将军在圣安东视察时称，军事行动“完全达到预期目标”，并赞扬部队的“英勇与纪律”。将军未提及重建问题。',
      ],
    },
    {
      kind: 'brief',
      title: '港口消息',
      paragraphs: ['海峡沿岸渔民反映，部分海域被划为军事禁区，捕鱼受影响。港口当局称将评估解除时间。'],
    },
    {
      kind: 'brief',
      title: '军方通告',
      paragraphs: ['前线补给线延长，部分部队反映物资送达延迟。后勤部门称正在调整运输方案。'],
    },
    {
      kind: 'brief',
      title: '征兵消息',
      paragraphs: ['征兵站延长开放时间。因近期应征人数增加，各站工作时间延至晚间八时。'],
    },
  ],
}

export const STRAIT_INCIDENT_PAPER: NewspaperData = {
  id: 'straitIncident',
  masthead: '阿尔登日报',
  edition: '海峡版 · 第 118 期',
  date: '王历四十七年 九月 二十三日',
  headline: '卡冈帝国就商船遇袭提出正式抗议',
  deck: '利伯塔炮击卡冈商船，海峡局势骤然紧张',
  stamp: '海峡版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '卡冈帝国外交部昨日就两艘卡冈籍商船在海峡遇袭一事向利伯塔提出正式抗议，要求利伯塔方面作出解释并赔偿损失。卡冈帝国声明称，两艘商船均为民用船只，未携带任何军事物资，此次袭击是“对国际航行安全的公然践踏”。利伯塔方面尚未作出回应。',
      ],
    },
    {
      kind: 'body',
      title: '卡冈帝国召回驻利伯塔使节',
      paragraphs: [
        '卡冈帝国昨日宣布召回驻利伯塔首都使节，以“就当前局势进行磋商”。卡冈方面未说明使节是否会返回利伯塔。观察家认为，此举标志着两国关系进一步紧张。',
      ],
    },
    {
      kind: 'body',
      title: '王国外交使节延长在卡冈的停留',
      paragraphs: [
        '外交部确认，王国驻卡冈帝国使节将延长原定访问日程，继续与卡冈方面进行会谈。外交部未透露会谈是否涉及商船遇袭事件。',
      ],
    },
    {
      kind: 'body',
      title: '海峡救援行动持续',
      paragraphs: [
        '军方人士称，商船遇袭后，救援队已抵达相关海域展开搜救。目前已救起部分落水船员，搜救工作仍在进行。',
      ],
    },
    {
      kind: 'brief',
      title: '港口消息',
      paragraphs: ['海峡沿岸渔民反映，军事禁区范围进一步扩大，捕鱼作业受严重影响。港口当局称解除时间尚不确定。'],
    },
  ],
}

export const CHAPTER3_PAPER: NewspaperData = {
  id: 'chapter3',
  masthead: '阿尔登日报',
  edition: '圣安东版 · 第 119 期',
  date: '王历四十七年 九月 二十四日',
  headline: '王国军队在圣安东外围完成休整',
  deck: '军方称部队状态良好，将继续按计划向南推进',
  stamp: '圣安东版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '圣安东，九月二十四日——王国军队在圣安东外围的休整与补给工作已于昨日完成。军方发言人表示，各部队“状态良好，士气高昂”，将继续按计划向南推进。发言人未透露下一步行动的具体时间与方向。',
      ],
    },
    {
      kind: 'body',
      title: '陆军部重申战场纪律',
      paragraphs: [
        '据陆军部发布的命令，各前线部队须严格执行战场纪律，确保作战效率。命令强调，任何违反纪律的行为“都将按战时条例处理，绝不姑息”。',
      ],
    },
    {
      kind: 'body',
      title: '蒙特罗将军视察后勤单位',
      paragraphs: [
        '奥克塔维奥·蒙特罗将军昨日视察了前线后勤单位，对补给运输工作表示满意。将军称“士兵的胃和炮弹同样重要”，并要求后勤部门“继续保障前线需求”。',
      ],
    },
    {
      kind: 'brief',
      title: '战时信息管制',
      paragraphs: [
        '陆军部宣布即日起实施战时信息管制。前线部队往来信件须经审查，民用通讯频段限制使用。军方称此举“旨在保障作战安全”。',
      ],
    },
    {
      kind: 'brief',
      title: '圣安东安置点',
      paragraphs: [
        '圣安东地区临时安置点已接收部分返乡居民。市政厅提醒，部分街区仍存在安全隐患，请居民遵从现场指引。',
      ],
    },
    {
      kind: 'brief',
      title: '阵亡通知',
      paragraphs: [
        '陆军部人事处提醒：近期部分阵亡通知因地址不详被退回。请各部队核实官兵家属最新住址，以免延误通知送达。',
      ],
    },
  ],
}

const CHAPTER4_BRIEFS: PaperBlock[] = [
  {
    kind: 'brief',
    paragraphs: [
      '圣安东外围村民反映，昨日战斗后田间散落大量装甲车残骸，部分村民已将金属板拆回家用作屋顶修缮材料。军方提醒，未爆弹药危险，请勿靠近残骸区域。',
    ],
  },
  {
    kind: 'brief',
    paragraphs: [
      '利伯塔方面昨日发表声明，称其在圣安东外围的“战术调整”系“主动收缩”，并非被击退。声明未解释为何装甲车残骸散落在推进方向的后方。',
    ],
  },
  {
    kind: 'brief',
    title: '圣安东战斗后俘获利伯塔步兵',
    paragraphs: [
      '圣安东战斗结束后，王国军队在城区清剿中俘获利伯塔步兵多人。军方称，俘虏已被押送至后方安置点，将按战时条例处理。具体人数未公布。',
    ],
  },
  {
    kind: 'brief',
    title: '卡冈帝国向利伯塔宣战',
    paragraphs: [
      '卡冈帝国昨日向利伯塔宣战，并派出军队越过边境袭击利伯塔侧翼。利伯塔方面称，卡冈的进攻“不会动摇其抵抗决心”。军事观察家指出，卡冈的介入可能改变边境战局。',
    ],
  },
]

export const CHAPTER4_BOTH_PAPER: NewspaperData = {
  id: 'chapter4Both',
  masthead: '阿尔登日报',
  edition: '圣安东版 · 第 120 期',
  date: '王历四十七年 九月 二十九日',
  headline: '王国军队击退利伯塔装甲反冲击',
  deck: '铁巢炮组实施火力压制，摧毁多个目标',
  stamp: '圣安东版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '圣安东，九月二十九日——王国军队昨日成功击退利伯塔装甲部队在圣安东外围的反冲击。铁巢炮组对敌方集结点实施火力压制，摧毁多个目标。军方发言人称，此次行动“展现了王国炮兵的高效与果断”。',
      ],
    },
    {
      kind: 'body',
      title: '利伯塔炮击平民区，造成平民伤亡',
      paragraphs: [
        '昨日战斗中，利伯塔方面对圣安东城西居民区实施炮击，造成平民伤亡和财产损失。军方发言人称，这是“利伯塔方面对平民目标的蓄意攻击”，并呼吁国际社会“关注利伯塔的战争罪行”。军方未透露具体伤亡数字。',
      ],
    },
    ...CHAPTER4_BRIEFS,
  ],
}

export const CHAPTER4_CAREFUL_PAPER: NewspaperData = {
  id: 'chapter4Careful',
  masthead: '阿尔登日报',
  edition: '圣安东版 · 第 120 期',
  date: '王历四十七年 九月 二十九日',
  headline: '王国军队击退利伯塔装甲反冲击',
  deck: '铁巢炮组实施精确打击，军方称行动专业与克制',
  stamp: '圣安东版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '圣安东，九月二十九日——王国军队昨日成功击退利伯塔装甲部队在圣安东外围的反冲击。铁巢炮组对敌方集结点实施精确打击。军方发言人称，此次行动“展现了王国炮兵的专业与克制”。',
      ],
    },
    ...CHAPTER4_BRIEFS,
  ],
}

export const CHAPTER5_PAPER: NewspaperData = {
  id: 'chapter5',
  masthead: '阿尔登日报',
  edition: '前线版 · 第 121 期',
  date: '王历四十七年 十月 五日',
  headline: '我军攻克利伯塔外围炮兵阵地',
  deck: '铁巢炮组摧毁山体堡垒与地道群',
  stamp: '前线版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '利伯塔外围，十月五日——我军昨日在铁巢炮组支援下，摧毁利伯塔军队位于外围山地的炮兵阵地。军方发言人表示，此次行动“有效消除了敌军对我军推进路线的火力威胁”。',
      ],
    },
    {
      kind: 'body',
      title: '蒙特罗将军就战局发表声明',
      paragraphs: [
        '奥克塔维奥·蒙特罗将军昨日就当前战局发表声明，称各部队“正按计划执行任务”，并强调“恢复旧疆域的目标不会因任何困难而改变”。声明未提及具体作战进展，也未提及国王陛下对战局的看法。',
      ],
    },
    {
      kind: 'body',
      title: '卡冈帝国军队继续向西推进',
      paragraphs: [
        '卡冈帝国军队昨日继续向西推进，与利伯塔军队在首府外围发生交火。卡冈方面表示，其部队“正在按计划完成任务”。利伯塔方面未作回应。',
      ],
    },
    {
      kind: 'brief',
      title: '利伯塔议会内部分歧',
      paragraphs: [
        '利伯塔议会就首府防御问题出现分歧。部分议员主张“保全城市优先”，另一些议员坚持“寸土不让”。议会未就此进行表决。',
      ],
    },
    {
      kind: 'brief',
      paragraphs: [
        '本报战地记者报道：前线官兵在战斗间隙积极开展文娱活动，某部士兵利用废旧弹壳制作棋子，在战壕中举行象棋比赛。士气高涨。',
      ],
    },
    {
      kind: 'brief',
      paragraphs: [
        '前线邮局通知：即日起，寄往北陆方向的包裹须开箱检查。火药、弹片、未爆弹药等物品一律禁止邮寄。邮局工作人员表示，此前曾有人试图将“纪念品”寄回家中。',
      ],
    },
    {
      kind: 'brief',
      paragraphs: [
        '本报征稿：欢迎前线官兵来信讲述战斗故事，稿件一经采用即付稿酬。来信请注明所属部队及军衔。',
      ],
    },
  ],
}

export const NEWSPAPERS = {
  daily: DAILY_PAPER,
  night: NIGHT_PAPER,
  stAnton: ST_ANTON_PAPER,
  stAntonAftermath: ST_ANTON_AFTERMATH_PAPER,
  straitIncident: STRAIT_INCIDENT_PAPER,
  chapter3: CHAPTER3_PAPER,
  chapter4Both: CHAPTER4_BOTH_PAPER,
  chapter4Careful: CHAPTER4_CAREFUL_PAPER,
  chapter5: CHAPTER5_PAPER,
} as const
