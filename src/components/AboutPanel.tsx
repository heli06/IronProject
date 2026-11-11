import { Modal } from './Modal'

interface AboutPanelProps {
  open: boolean
  onClose: () => void
}

export function AboutPanel({ open, onClose }: AboutPanelProps) {
  return (
    <Modal
      open={open}
      title="关于《炮塔之下》"
      subtitle="v1.0.1 · 全六章"
      onClose={onClose}
      footer={
        <div className="row">
          <span className="spacer" />
          <button type="button" className="btn btn-primary" onClick={onClose}>
            关闭
          </button>
        </div>
      }
    >
      <div className="about-kicker">BENEATH THE TURRET / COMPLETE EDITION</div>
      <h3 className="about-title">炮塔之下</h3>
      <p className="about-copy">
        一款柴油朋克叙事游戏。你是铁巢炮组的标绘手阿德里安·维拉。观测报告进来，
        你在地图上标出目标方格；你读出的编号，就是炮弹要去的地方。
      </p>

      <section className="about-section">
        <h4 className="about-section-title">内容提示</h4>
        <p className="about-copy">
          本作包含战争、炮击、平民伤亡与军队内部冲突等虚构情节。故事、人物、地名与政权均为架空设定，
          与现实国家、组织或个人无关。
        </p>
      </section>

      <section className="about-section">
        <h4 className="about-section-title">制作</h4>
        <ul className="about-list">
          <li><strong>制作</strong>　IronProject</li>
          <li><strong>引擎</strong>　React 19 + Vite 8 + TypeScript</li>
          <li><strong>存档</strong>　@66rpg/lumimaker-sdk（幻光内云存档，其他站点本机存档）</li>
          <li><strong>音频实现</strong>　HTMLAudio + WebAudio 实时合成</li>
        </ul>
      </section>

      <section className="about-section">
        <h4 className="about-section-title">音频来源</h4>
        <p className="about-copy">
          背景音乐与音效来自幻光免费素材库 / 橙光素材库（66RPG.com），按该素材库的免费素材授权使用。
        </p>
        <ul className="about-list">
          <li><strong>背景音乐</strong>　灰暗的城市、废旧仓库、沉重的忧伤</li>
          <li><strong>交互与通讯</strong>　机械点击音、机械按钮声、电报机接收声、转盘电话拨号声、放下电话声、电波杂音</li>
          <li><strong>环境与机械</strong>　深沉能量音、幽灵般的风声、石阶脚步声、厚重铁门上锁、聚光灯开灯、打开档案柜</li>
          <li><strong>纸张</strong>　翻找东西声、揉搓纸张声</li>
          <li><strong>火控与炮击</strong>　大炮开火、强力爆破声</li>
          <li><strong>生活</strong>　倒水声</li>
          <li><strong>特别标注</strong>　大炮开火、石阶脚步声：原始文件标注 (c) Taira Komori / 66RPG.com</li>
        </ul>
      </section>

      <section className="about-section">
        <h4 className="about-section-title">美术</h4>
        <p className="about-copy">
          炮塔内部、走廊、铁巢远景、四名角色立绘与两张报纸照片为 AI 生成，
          已统一裁切、降饱和、压暗并叠加颗粒处理；素材存放在 `assets/images/`。
          地图、纸张、印章、图标与全部文字排版由 CSS / SVG 绘制。
        </p>
      </section>

      <section className="about-section">
        <h4 className="about-section-title">虚构声明</h4>
        <p className="about-copy">
          本作中出现的阿尔登王国、利伯塔共和国、卡冈帝国、铁巢及相关人物均为虚构。
          故事中的报纸、命令与报告亦为剧情道具，不代表任何现实立场。
        </p>
      </section>
    </Modal>
  )
}
