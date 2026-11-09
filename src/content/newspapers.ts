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
  id: 'daily' | 'night' | 'stAnton'
  masthead: string
  edition: string
  date: string
  headline: string
  deck: string
  photo?: string
  stamp?: string
  blocks: PaperBlock[]
}

export const DAILY_PAPER: NewspaperData = {
  id: 'daily',
  masthead: '阿尔登日报',
  edition: '前线版 · 第 114 期',
  date: '王历四十七年 九月 十二日',
  headline: '国王陛下巡视北方 称和平仍是王国最宝贵的财富',
  deck: '陛下在石桥镇停留半日，参观集市与地方学校，未就边境局势发表进一步评论。',
  photo: pressKing,
  stamp: '前线版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '本报讯。王历四十七年九月十一日，国王陛下抵达北陆石桥镇，开始对北方边境为期三日的巡视。这是陛下今年第二次离开首都。',
        '上午，陛下在地方官员陪同下参观了石桥镇集市，并向聚集在街道两侧的民众挥手致意。随行人员称，陛下“精神矍铄”，在集市上停留了约半小时，询问了今年小麦与腌菜的收成。',
        '下午，陛下前往镇外的一所地方学校，旁听了半节课。离开前，陛下对随行记者说：“和平仍是王国最宝贵的财富。”除此之外，陛下未就边境局势发表进一步评论。',
        '据王宫方面消息，陛下将在巡视结束后返回首都，并主持秋季的宫廷会议。',
      ],
    },
    {
      kind: 'photo',
      caption: '国王陛下官方肖像。',
    },
    {
      kind: 'body',
      title: '将军在南部边境视察部队',
      kicker: '军事',
      paragraphs: [
        '本报讯。陆军将军于前日抵达南部边境，视察驻防部队与前沿观察哨。这是将军本月第二次前往边境。',
        '在视察中，将军检阅了装甲部队与炮兵阵地，并听取了关于边境防务的汇报。将军在讲话中再次提到“恢复旧疆域”与“完成统一大业”，称王国“不能再把安全寄托在邻国的善意上”。',
        '陆军部未就将军讲话中的具体部署作出说明。有分析人士指出，将军此次视察的路线经过多个新近增援的据点，其篇幅与规格均超过国王陛下巡视北方的报道。',
        '将军在离开前与士兵共进午餐。据在场人员描述，将军“话不多，但听得很仔细”。',
      ],
    },
    {
      kind: 'brief',
      title: '边境贸易关税调整',
      paragraphs: [
        '本报讯。陆军部与财政部联合发布公告，自下月起，边境商队通行费用上调两成。公告称，此举是为了“加强边境管理与基础设施维护”。',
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
  headline: '利伯塔武装分子炮击石桥镇医院，王国严正谴责',
  deck: '陆军部称袭击“严重违反停火协议精神”，伤亡情况正在统计中。',
  photo: pressIronNest,
  stamp: '号外',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '本报讯。当日下午，利伯塔武装分子向石桥镇外围居民区发动炮击，一所医院被击中，周边民居受损。王国陆军部已就此提出严正抗议，称此举“严重违反停火协议精神”，并保留进一步回应的权利。',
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
        '本报讯。国王陛下当日致电石桥镇地方官员，对在炮击中受伤的平民表示慰问，并要求“全力救治，妥善安置”。',
        '电文全文将在明日刊登。王宫方面表示，陛下对袭击事件“深感痛心”，并已指示陆军部彻查。',
        '这是国王陛下本月第二次就边境事件发表公开表态。上一次是在将军视察南部边境之后。',
      ],
    },
    {
      kind: 'body',
      title: '“王庭之盾”：铁巢的战略价值',
      kicker: '军事评论',
      paragraphs: [
        '本报军事观察员评论。自铁巢部署边境以来，其威慑作用已日益显现。作为王国陆军最重型的地面火力平台，铁巢的存在本身即是对任何潜在挑衅者的有力回应。',
        '有分析人士指出，铁巢的部署位置经过精心选择，可覆盖边境多个关键区域。陆军部未就铁巢的具体部署细节发表评论。',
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
      title: '前线版编者按',
      paragraphs: [
        '本报将一如既往，为前线将士提供准确、可靠的消息。',
      ],
    },
  ],
}

export const ST_ANTON_PAPER: NewspaperData = {
  id: 'stAnton',
  masthead: '阿尔登日报',
  edition: '圣安东版 · 第 116 期',
  date: '王历四十七年 九月 十四日',
  headline: '圣安东恢复秩序',
  deck: '阿尔登军队推进顺利，利伯塔势力向南撤离',
  stamp: '圣安东版',
  blocks: [
    {
      kind: 'lead',
      paragraphs: [
        '昨日，阿尔登军队进入圣安东，恢复该地区秩序。利伯塔方面在短暂接火后向南撤离。行动中，铁巢炮组对敌方阵地实施了精确打击，有效削弱了利伯塔方面的防御能力。',
        '目前圣安东部分地区供电中断，市政部门正在抢修。军方提醒居民，如遇生活困难可前往临时安置点。',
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
      paragraphs: ['圣安东市政部门提醒：近期供水管道检修，部分街区水压偏低。请居民提前储水。'],
    },
  ],
}

export const NEWSPAPERS = {
  daily: DAILY_PAPER,
  night: NIGHT_PAPER,
  stAnton: ST_ANTON_PAPER,
} as const
