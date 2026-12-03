const isIqiyiBuild = import.meta.env.MODE === 'iqiyi'

export const UI_COPY = isIqiyiBuild
  ? {
      continueGame: '继续',
      startNewGame: '开始新篇',
      startGame: '开始',
      aboutIntro:
        '一部柴油朋克互动叙事作品。你是铁巢炮组的标绘手阿德里安·维拉。观测报告进来，你在地图上标出目标方格；你读出的编号，就是炮弹要去的地方。',
      dialogueHistorySuffix: '仅限当前这次体验。',
      saveVersionError: '这个存档来自更新版本的作品，请先更新作品',
      audioCredit: '音频素材：橙光素材库',
      audioSource: '背景音乐与音效来自幻光免费素材库 / 橙光素材库，按该素材库的免费素材授权使用。',
      tairaCredit: '大炮开火、石阶脚步声：原始文件标注 (c) Taira Komori',
    }
  : {
      continueGame: '继续游戏',
      startNewGame: '开始新游戏',
      startGame: '开始游戏',
      aboutIntro:
        '一款柴油朋克叙事游戏。你是铁巢炮组的标绘手阿德里安·维拉。观测报告进来，你在地图上标出目标方格；你读出的编号，就是炮弹要去的地方。',
      dialogueHistorySuffix: '仅限当前这次游戏。',
      saveVersionError: '这个存档来自更新版本的游戏，请先更新游戏',
      audioCredit: '音频素材：橙光素材库 / 66RPG.com',
      audioSource:
        '背景音乐与音效来自幻光免费素材库 / 橙光素材库（66RPG.com），按该素材库的免费素材授权使用。',
      tairaCredit: '大炮开火、石阶脚步声：原始文件标注 (c) Taira Komori / 66RPG.com',
    }
