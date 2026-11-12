import { describe, expect, it } from 'vitest'
import { CHARACTERS } from '../src/content/characters'
import {
  CHAT_SCRIPTS,
  AFTER_MISSION_1,
  AFTER_MISSION_2,
  HOSPITAL_BRIEFING,
  HOSPITAL_INTERCEPT,
  NIGHT_INTRO,
  OPENING,
  TUTORIAL_BRIEFING,
} from '../src/content/scripts'
import { MISSION_LIST, MISSIONS } from '../src/content/missions'
import {
  CHAPTER1_AFTERMATH,
  CHAPTER1_AWARD,
  CHAPTER1_DEVIATION,
  CHAPTER1_FLARE_BRIEF,
  CHAPTER1_REQUEST,
  CHAPTER1_TARGETS,
} from '../src/content/chapter1'
import {
  CHAPTER2_AFTER_SHIP1,
  CHAPTER2_ALVARO_CHAT,
  CHAPTER2_BRIEFING,
  CHAPTER2_CARLOS_CHAT,
  CHAPTER2_DISTRESS,
  CHAPTER2_EMILIO_CHAT,
  CHAPTER2_LUCIA_COVER,
  CHAPTER2_LUCIA_INJURED,
  CHAPTER2_LUCIA_KILLED,
  CHAPTER2_LUCIA_TRUTH,
} from '../src/content/chapter2'
import {
  CHAPTER3_AFTERMATH,
  CHAPTER3_CONFRONTATION,
  CHAPTER3_DAY,
  CHAPTER3_LUCIA_SILENCE,
  CHAPTER3_LUCIA_TRUTH,
  CHAPTER3_WAKE,
} from '../src/content/chapter3'
import {
  CHAPTER4_AFTER_BATTLE,
  CHAPTER4_AFTER_ROUND1,
  CHAPTER4_ALVARO_CHAT,
  CHAPTER4_EMILIO_CHAT,
  CHAPTER4_INTRO,
  CHAPTER4_LEAFLET_HIDDEN,
  CHAPTER4_LEAFLET_INTRO,
  CHAPTER4_LEAFLET_REPORTED,
  CHAPTER4_LUCIA_CHAT,
  CHAPTER4_PROTEST,
  CHAPTER4_WEST_REPORT,
  CHAPTER4_ROUND2_REPORT,
  CHAPTER4_AFTER_TEAR,
  CHAPTER4_TEAR_REQUEST,
} from '../src/content/chapter4'
import {
  CHAPTER5_AFTER_BATTERY,
  CHAPTER5_AFTER_CLEANING,
  CHAPTER5_ALVARO_CHAT,
  CHAPTER5_BETWEEN_TARGETS,
  CHAPTER5_BORE_CHECK,
  CHAPTER5_BRIEFING,
  CHAPTER5_COUNTER_BRIEF,
  CHAPTER5_EMILIO_CHAT,
  CHAPTER5_LUCIA_CHAT,
  CHAPTER5_LUCIA_MARIA_CHAT,
  CHAPTER5_LUCIA_MARIA_NEUTRAL_CHAT,
  CHAPTER5_LUCIA_NEUTRAL_CHAT,
} from '../src/content/chapter5'
import {
  CHAPTER6_ALVARO_BOUND,
  CHAPTER6_ALVARO_KILLED,
  CHAPTER6_ALVARO_WITNESS,
  CHAPTER6_COMMAND,
  CHAPTER6_CONFLICT,
  CHAPTER6_NO_LUCIA_COMMAND,
  CHAPTER6_NO_PISTOL,
  CHAPTER6_ROYAL_AFTERMATH,
  CHAPTER6_SOLO_CONTACT,
  CHAPTER6_SOLO_CONTACT_NO_LUCIA,
  CHAPTER6_SOLO_ORDER,
  CHAPTER6_SOLO_REFUSAL,
  CHAPTER6_SOLO_PISTOL,
  CHAPTER6_UPRISING,
  CHAPTER6_UPRISING_DEFENSE,
  chapter6LuciaNight,
  chapter6UprisingAftermath,
} from '../src/content/chapter6'
import { buildEnding, ENDING_META } from '../src/content/endings'
import {
  CHAPTER3_PAPER,
  CHAPTER4_BOTH_PAPER,
  CHAPTER4_CAREFUL_PAPER,
  CHAPTER5_PAPER,
  NEWSPAPERS,
  ST_ANTON_PAPER,
  STRAIT_INCIDENT_PAPER,
} from '../src/content/newspapers'
import { FILE_DOCS, LEAFLET_DOC, observationTelegram } from '../src/content/files'
import { cellCenter, cellFromPoint, pointInCircle } from '../src/game/geometry'
import {
  correctIntersectionIndex,
  missionIntersections,
} from '../src/game/missionGeometry'
import {
  computePlotIntersections,
  correctPlotIntersectionIndex,
  missionPlots,
} from '../src/game/plotting'
import {
  appendDialogueHistory,
  DIALOGUE_HISTORY_LIMIT,
} from '../src/game/DialogueHistory'
import {
  DEFAULT_FLAGS,
  flagsForChapterStart,
  createDefaultSave,
  createSaveWithProgress,
  decodeSaveCode,
  encodeSaveCode,
  normalizeSave,
  parseImport,
  parseSaveBytes,
  serializeExport,
  SAVE_GAME,
  SAVE_SCHEMA,
} from '../src/game/save'

const SCRIPTS = [
  OPENING,
  TUTORIAL_BRIEFING,
  AFTER_MISSION_1,
  AFTER_MISSION_2,
  HOSPITAL_BRIEFING,
  HOSPITAL_INTERCEPT,
  NIGHT_INTRO,
  CHAPTER1_AWARD,
  CHAPTER1_REQUEST,
  CHAPTER1_TARGETS,
  CHAPTER1_DEVIATION,
  CHAPTER1_AFTERMATH,
  CHAPTER1_FLARE_BRIEF,
  CHAPTER2_ALVARO_CHAT,
  CHAPTER2_BRIEFING,
  CHAPTER2_CARLOS_CHAT,
  CHAPTER2_EMILIO_CHAT,
  CHAPTER2_AFTER_SHIP1,
  CHAPTER2_DISTRESS,
  CHAPTER2_LUCIA_INJURED,
  CHAPTER2_LUCIA_KILLED,
  CHAPTER2_LUCIA_TRUTH,
  CHAPTER2_LUCIA_COVER,
  CHAPTER3_WAKE,
  CHAPTER3_CONFRONTATION,
  CHAPTER3_AFTERMATH,
  CHAPTER3_DAY,
  CHAPTER3_LUCIA_TRUTH,
  CHAPTER3_LUCIA_SILENCE,
  CHAPTER4_INTRO,
  CHAPTER4_AFTER_ROUND1,
  CHAPTER4_ROUND2_REPORT,
  CHAPTER4_PROTEST,
  CHAPTER4_WEST_REPORT,
  CHAPTER4_TEAR_REQUEST,
  CHAPTER4_AFTER_TEAR,
  CHAPTER4_AFTER_BATTLE,
  CHAPTER4_ALVARO_CHAT,
  CHAPTER4_EMILIO_CHAT,
  CHAPTER4_LUCIA_CHAT,
  CHAPTER4_LEAFLET_INTRO,
  CHAPTER4_LEAFLET_HIDDEN,
  CHAPTER4_LEAFLET_REPORTED,
  CHAPTER5_BRIEFING,
  CHAPTER5_BORE_CHECK,
  CHAPTER5_AFTER_CLEANING,
  CHAPTER5_BETWEEN_TARGETS,
  CHAPTER5_COUNTER_BRIEF,
  CHAPTER5_AFTER_BATTERY,
  CHAPTER5_ALVARO_CHAT,
  CHAPTER5_EMILIO_CHAT,
  CHAPTER5_LUCIA_CHAT,
  CHAPTER5_LUCIA_MARIA_CHAT,
  CHAPTER5_LUCIA_NEUTRAL_CHAT,
  CHAPTER5_LUCIA_MARIA_NEUTRAL_CHAT,
  ...Object.values(CHAT_SCRIPTS),
  chapter6LuciaNight(true),
  chapter6LuciaNight(false),
  chapter6UprisingAftermath(true),
  chapter6UprisingAftermath(false),
  CHAPTER6_COMMAND,
  CHAPTER6_NO_LUCIA_COMMAND,
  CHAPTER6_UPRISING,
  CHAPTER6_UPRISING_DEFENSE,
  CHAPTER6_SOLO_ORDER,
  CHAPTER6_SOLO_REFUSAL,
  CHAPTER6_SOLO_PISTOL,
  CHAPTER6_NO_PISTOL,
  CHAPTER6_ROYAL_AFTERMATH,
  CHAPTER6_SOLO_CONTACT,
  CHAPTER6_SOLO_CONTACT_NO_LUCIA,
  CHAPTER6_CONFLICT,
  CHAPTER6_ALVARO_BOUND,
  CHAPTER6_ALVARO_KILLED,
  CHAPTER6_ALVARO_WITNESS,
]

describe('missions', () => {
  it('每个任务的目标方格都由观测数据真实交会得到（提前量任务除外）', () => {
    for (const mission of MISSION_LIST.filter(
      (item) =>
        item.id !== 'chapter4Round1' &&
        item.id !== 'chapter5Tunnel' &&
        item.id !== 'chapter5Counterattack' &&
        item.id !== 'chapter6Uprising' &&
        item.id !== 'chapter6Royal',
    )) {
      const points = missionIntersections(mission)
      const correct = correctIntersectionIndex(mission, points)
      expect(points.length, `${mission.id} 应有交点`).toBeGreaterThan(0)
      expect(correct, `${mission.id} 应有正确交点`).toBeGreaterThanOrEqual(0)
      const point = points[correct]
      expect(cellFromPoint(point)?.code).toBe(mission.targetCell)
    }
  })

  it('第4章第一轮由 C2 交点向东修正一格到 D2', () => {
    const points = missionIntersections(MISSIONS.chapter4Round1)
    expect(points).toHaveLength(1)
    expect(cellFromPoint(points[0])?.code).toBe('C2')
    expect(MISSIONS.chapter4Round1.targetCell).toBe('D2')
  })

  it('第4章第二轮交会出 D4 和 H2 两个居中候选点', () => {
    const points = missionIntersections(MISSIONS.chapter4West)
    expect(points).toHaveLength(2)
    const cells = points.map((point) => cellFromPoint(point)?.code)
    expect(cells).toEqual(expect.arrayContaining(['D4', 'H2']))
    expect(MISSIONS.chapter4West.targetCell).toBe('D4')
    expect(MISSIONS.chapter4West2.targetCell).toBe('H2')
    expect(MISSIONS.chapter4WestD4.targetCell).toBe('D4')
    expect(MISSIONS.chapter4West.acceptedCells).toEqual(['D4', 'H2'])
    expect(MISSIONS.chapter4West.confirmationLines?.H2).toContain('装甲目标起火')
    expect(MISSIONS.chapter4West2.requiredAmmo).toBe('AP')
    expect(MISSIONS.chapter4WestD4.requiredAmmo).toBe('AP')
    expect(MISSIONS.chapter4East.targetCell).toBe('H2')
    expect(MISSIONS.chapter4East.observerNote).toContain('H2')
    expect(MISSIONS.chapter4East.observerNote).toContain('催泪弹目标')
    expect(CHAPTER4_TEAR_REQUEST.lines.some((line) => line.text.includes('坐标 H2'))).toBe(true)
    expect(MISSIONS.chapter4Confirmed.targetCell).toBe('H2')
    expect(CHAPTER4_WEST_REPORT.lines.some((line) => line.text.includes('D4 打错了'))).toBe(true)
    expect(CHAPTER4_WEST_REPORT.lines.some((line) => line.text.includes('战争必要的代价'))).toBe(true)
    for (const point of points) {
      const margins = [
        point.x % 120,
        120 - (point.x % 120),
        point.y % 120,
        120 - (point.y % 120),
      ]
      expect(Math.min(...margins)).toBeGreaterThanOrEqual(25)
    }
  })

  it('目标方格与红圈在地图范围内', () => {
    for (const mission of MISSION_LIST) {
      const target = cellCenter(mission.targetCell)
      expect(target).not.toBeNull()
      expect(target!.x).toBeGreaterThan(0)
      expect(target!.y).toBeGreaterThan(0)
      expect(target!.x).toBeLessThan(960)
      expect(target!.y).toBeLessThan(720)
      expect(pointInCircle(target!, mission.redZone, mission.redZone.r)).toBe(true)
    }
  })

  it('普通任务只有一个候选交点', () => {
    const multiCandidate = new Set([
      'chapter4Round1',
      'chapter4Recon',
      'chapter4West',
      'chapter4WestD4',
      'chapter4West2',
      'chapter4East',
      'chapter4Confirmed',
      'chapter5Opening',
      'chapter5Fortress',
      'chapter5Tunnel',
      'chapter5Counterattack',
      'chapter6Uprising',
      'chapter6FinalBarrage',
      'chapter6Royal',
    ])
    for (const mission of MISSION_LIST.filter((item) => !multiCandidate.has(item.id))) {
      const points = missionIntersections(mission)
      expect(points, `${mission.id} 不应出现两个候选位置`).toHaveLength(1)
      expect(cellFromPoint(points[0])?.code).toBe(mission.targetCell)
    }
  })

  it('医院任务的交点是 E4', () => {
    const points = missionIntersections(MISSIONS.hospital)
    expect(points).toHaveLength(1)
    expect(cellFromPoint(points[0])?.code).toBe('E4')
  })

  it('弹药存放点提示使用穿甲弹，照明弹任务允许 HE 但会触发错误弹种坏结局', () => {
    expect(MISSIONS.stAnton2.requiredAmmo).toBe('AP')
    expect(MISSIONS.stAnton2.ammoOptions).toEqual(['HE', 'AP'])
    expect(observationTelegram(MISSIONS.stAnton2).body.join('\n')).toContain(
      '该弹药存放点有厚实掩体。建议使用穿甲弹。',
    )
    expect(MISSIONS.stAntonFlare.ammoOptions).toEqual(['HE', 'AP', 'STAR'])
    expect(MISSIONS.stAntonFlare.wrongAmmoBadEnding).toBe(true)
  })

  it('照明弹任务由观察哨直接报读坐标，电文不再列方位', () => {
    expect(MISSIONS.stAntonFlare.directCoordinate).toBe('D3')
    const body = observationTelegram(MISSIONS.stAntonFlare).body.join('\n')
    expect(body).toContain('固定目标在 D3。')
    expect(body).not.toContain('方位 044°')
    expect(body).not.toContain('方位 307°')
  })

  it('方位读数只使用整数度', () => {
    for (const mission of MISSION_LIST) {
      for (const observation of mission.observations) {
        if (observation.kind !== 'bearing') continue
        expect(Number.isInteger(observation.value), `${mission.id} ${observation.id}`).toBe(true)
        expect(observation.label, `${mission.id} ${observation.id}`).not.toMatch(/\d\.\d°/)
      }
    }
  })

  it('第三目标允许官方格和八邻格，其余格不通过', () => {
    const accepted = MISSIONS.stAnton3.acceptedCells ?? []
    expect(accepted).toHaveLength(9)
    expect(accepted).toEqual(
      expect.arrayContaining(['E4', 'D3', 'D4', 'D5', 'E3', 'E5', 'F3', 'F4', 'F5']),
    )
  })

  it('手绘数据与任务观测数据得到相同的正确方格', () => {
    for (const mission of MISSION_LIST.filter(
      (item) =>
        item.id !== 'chapter4Round1' &&
        item.id !== 'chapter5Tunnel' &&
        item.id !== 'chapter5Counterattack' &&
        item.id !== 'chapter6Uprising' &&
        item.id !== 'chapter6Royal',
    )) {
      const plots = missionPlots(mission)
      const points = computePlotIntersections(plots)
      const correct = correctPlotIntersectionIndex(mission, points)
      expect(points.length, `${mission.id} 手绘应有交点`).toBeGreaterThan(0)
      expect(correct, `${mission.id} 手绘应有正确交点`).toBeGreaterThanOrEqual(0)
      expect(cellFromPoint(points[correct])?.code).toBe(mission.targetCell)
    }
  })

  it('画错方位线时不会误判为目标方格', () => {
    const wrong = {
      'A-bearing': { post: 'A' as const, kind: 'bearing' as const, value: 0 },
      'B-bearing': { post: 'B' as const, kind: 'bearing' as const, value: 0 },
    }
    const points = computePlotIntersections(wrong)
    expect(points).toHaveLength(0)
    expect(correctPlotIntersectionIndex(MISSIONS.hospital, points)).toBe(-1)
  })

  it('第一关的方位和距离都来自 A 哨，只产生一个交点', () => {
    const plots = missionPlots(MISSIONS.training1)
    expect(Object.keys(plots)).toEqual(['A-bearing', 'A-distance'])
    expect(computePlotIntersections(plots)).toHaveLength(1)
    expect(cellFromPoint(computePlotIntersections(plots)[0])?.code).toBe('D3')
  })

  it('观察哨电文与事后文件内容一致，托马斯并入了 A 哨报告', () => {
    const report = observationTelegram(MISSIONS.training1)
    const copy = observationTelegram(MISSIONS.training1)
    expect(copy).toEqual(report)
    expect(report.signature).toContain('托马斯')
    expect(report.body.join('\n')).toContain('A 哨：方位 044°，距离 3.7 km。')
    expect(report.body.join('\n')).toContain('香茅油')
    expect(report.body.join('\n')).not.toContain('废弃谷仓')
    expect(observationTelegram(MISSIONS.training2).body.join('\n')).not.toContain('香茅油')
  })
})

describe('scripts', () => {
  it('所有台词都有存在的说话人与非空文本', () => {
    for (const script of SCRIPTS) {
      expect(script.id.length).toBeGreaterThan(0)
      expect(script.lines.length).toBeGreaterThan(0)
      for (const line of script.lines) {
        expect(CHARACTERS[line.speaker], `${script.id} 的说话人 ${line.speaker}`).toBeTruthy()
        expect(line.text.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('开场在合适的位置亮起炮塔内部', () => {
    expect(OPENING.lines.some((line) => line.revealStage)).toBe(true)
  })
})

describe('newspapers and files', () => {
  it('两份报纸都有标题、导语和版面块', () => {
    for (const paper of Object.values(NEWSPAPERS)) {
      expect(paper.headline.length).toBeGreaterThan(0)
      expect(paper.deck.length).toBeGreaterThan(0)
      expect(paper.blocks.length).toBeGreaterThanOrEqual(3)
      expect(paper.blocks.every((block) => block.kind === 'photo' || (block.paragraphs?.length ?? 0) > 0)).toBe(
        true,
      )
    }
  })

  it('圣安东报纸使用第1章原文标题与两篇简讯', () => {
    expect(ST_ANTON_PAPER.headline).toBe('圣安东恢复秩序')
    expect(ST_ANTON_PAPER.blocks.some((block) => block.title?.includes('蒙特罗将军'))).toBe(true)
    expect(
      ST_ANTON_PAPER.blocks.some((block) =>
        block.paragraphs?.some((text) => text.includes('晋升上尉')),
      ),
    ).toBe(true)
  })

  it('第3章报纸记录休整、纪律、后勤和信息管制', () => {
    expect(CHAPTER3_PAPER.headline).toBe('王国军队在圣安东外围完成休整')
    expect(CHAPTER3_PAPER.blocks.some((block) => block.title === '陆军部重申战场纪律')).toBe(true)
    expect(
      CHAPTER3_PAPER.blocks.some((block) =>
        block.paragraphs?.some((text) => text.includes('信息管制')),
      ),
    ).toBe(true)
  })

  it('第2章报纸记录商船遇袭与卡冈抗议', () => {
    expect(STRAIT_INCIDENT_PAPER.headline).toBe('卡冈帝国就商船遇袭提出正式抗议')
    expect(STRAIT_INCIDENT_PAPER.deck).toContain('利伯塔炮击卡冈商船')
    expect(NEWSPAPERS.stAntonAftermath.headline).toBe('圣安东外围战事暂歇')
  })

  it('第4章报纸按是否射击两个候选点产生差分', () => {
    expect(CHAPTER4_BOTH_PAPER.blocks.some((block) => block.title === '利伯塔炮击平民区，造成平民伤亡')).toBe(true)
    expect(CHAPTER4_CAREFUL_PAPER.blocks.some((block) => block.title === '利伯塔炮击平民区，造成平民伤亡')).toBe(false)
    expect(CHAPTER4_CAREFUL_PAPER.deck).toContain('专业与克制')
    expect(LEAFLET_DOC.title).toBe('他们还要骗你多久？')
    expect(LEAFLET_DOC.body.join('\n')).toContain('卡冈帝国就在东边看着')
  })

  it('第4章第二发为催泪弹，命中后步兵投降；报纸加入俘虏与卡冈宣战', () => {
    expect(MISSIONS.chapter4West.ammo).toBe('AP')
    expect(MISSIONS.chapter4East.ammo).toBe('TEAR')
    expect(MISSIONS.chapter4East.targetCell).toBe('H2')
    expect(CHAPTER4_TEAR_REQUEST.lines.some((item) => item.text.includes('催泪弹'))).toBe(true)
    expect(CHAPTER4_AFTER_TEAR.lines.some((item) => item.text.includes('向我方投降'))).toBe(true)
    for (const paper of [CHAPTER4_BOTH_PAPER, CHAPTER4_CAREFUL_PAPER]) {
      expect(paper.blocks.some((block) => block.title === '圣安东战斗后俘获利伯塔步兵')).toBe(true)
      expect(paper.blocks.some((block) => block.title === '卡冈帝国向利伯塔宣战')).toBe(true)
    }
  })

  it('第5章包含两发偏弹、三发 AP 堡垒、地道催泪/高爆和补射', () => {
    expect(MISSIONS.chapter5Opening.shots).toHaveLength(2)
    expect(MISSIONS.chapter5Opening.shots?.every((shot) => shot.forcedMiss)).toBe(true)
    expect(MISSIONS.chapter5Fortress.shots).toHaveLength(3)
    expect(MISSIONS.chapter5Fortress.shots?.every((shot) => shot.requiredAmmo === 'AP')).toBe(true)
    expect(MISSIONS.chapter5Tunnel.shots?.map((shot) => shot.requiredAmmo)).toEqual(['TEAR', 'HE'])
    expect(MISSIONS.chapter5Tunnel.targetCell).toBe('F4')
    expect(MISSIONS.chapter5Counterattack.targetCell).toBe('D5')
    const counterBase = missionIntersections(MISSIONS.chapter5Counterattack)
    expect(cellFromPoint(counterBase[0])?.code).toBe('F5')
    expect(MISSIONS.chapter5Counterattack.observerNote).toContain('向西修正 2 格')
    expect(CHAPTER5_PAPER.headline).toBe('我军攻克利伯塔首府外围阵地')
    expect(CHAPTER5_PAPER.blocks.some((block) => block.title === '卡冈帝国军队继续向西推进')).toBe(true)
    expect(CHAPTER5_PAPER.blocks.some((block) => block.title === '利伯塔议会内部分歧')).toBe(true)
  })

  it('第6章包含三个催泪弹目标、六发总攻和三个主结局', () => {
    expect(MISSIONS.chapter6Uprising.shotTargets).toEqual(['A4', 'A3', 'A5'])
    expect(MISSIONS.chapter6Uprising.timeLimitSeconds).toBe(90)
    expect(MISSIONS.chapter6FinalBarrage.shotTargets).toHaveLength(6)
    expect(MISSIONS.chapter6FinalBarrage.shotTargets).toEqual(['C2', 'D2', 'E2', 'C4', 'D4', 'E4'])
    expect(MISSIONS.chapter6FinalBarrage.shots?.map((shot) => shot.line)).toEqual([
      '国家图书馆的穹顶在爆炸中塌落。',
      '首府博物馆的正面外墙被掀开。',
      '圣维拉尔多大教堂的钟楼折断。',
      '利伯塔大学的主楼起火。',
      '消防总局的屋顶坍塌。',
      '利伯塔中央银行的立面被炸穿。',
    ])
    expect(MISSIONS.chapter6Royal.targetCell).toBe('G5')
    expect(MISSIONS.chapter6Royal.targetDisplay).toBe('利伯塔守军指挥所')
    expect(CHAPTER6_CONFLICT.lines.some((line) => line.text.includes('利伯塔守军指挥所'))).toBe(true)
    expect(CHAPTER6_SOLO_ORDER.lines.some((line) => line.text.includes('不，长官'))).toBe(false)
    expect(CHAPTER6_SOLO_REFUSAL.lines.some((line) => line.text.includes('不，长官'))).toBe(true)
    expect(CHAPTER6_ROYAL_AFTERMATH.lines.some((line) => line.text.includes('召回国述职'))).toBe(true)
    const uprisingAftermathWithLucia = chapter6UprisingAftermath(true)
    const uprisingAftermathWithoutLucia = chapter6UprisingAftermath(false)
    expect(uprisingAftermathWithLucia.lines.some((line) => line.speaker === 'lucia')).toBe(true)
    expect(uprisingAftermathWithoutLucia.lines.some((line) => line.speaker === 'lucia')).toBe(false)
    expect(uprisingAftermathWithoutLucia.lines.some((line) => line.speaker === 'player')).toBe(true)
    const flags = {
      ...DEFAULT_FLAGS,
      mariaSaved: true,
      mariaFate: 'injured' as const,
      alvaroFate: 'witness' as const,
      chapter4FiredBoth: true,
    }
    for (const id of ['celebrated', 'conquered', 'uprising'] as const) {
      const ending = buildEnding(id, flags)
      expect(ending.title).toBe(ENDING_META[id].title)
      expect(ending.newspaper.headline.length).toBeGreaterThan(0)
      expect(ending.newspaper.blocks.length).toBeGreaterThan(1)
      expect(ending.fates.some((fate) => fate.includes('玛丽亚'))).toBe(true)
      expect(
        ending.fates.some(
          (fate) => fate.includes('托马斯父亲') || fate.includes('老校长') || fate.includes('阿尔塔米拉小学'),
        ),
      ).toBe(true)
      expect(ending.fates.some((fate) => fate.includes('卡冈'))).toBe(true)
    }
    expect(buildEnding('conquered', flags).fates.some((fate) => fate.includes('升官'))).toBe(true)
    expect(buildEnding('uprising', flags).fates.some((fate) => fate.includes('证人'))).toBe(true)
    const submitted = buildEnding('celebrated', flags)
    expect(submitted.title).toBe('归顺之城')
    expect(submitted.newspaper.headline).toBe('首府归顺王室，蒙特罗将军被解职')
    expect(submitted.newspaper.blocks[0]?.paragraphs?.[0]).toContain('利伯塔守军指挥所')
    expect(submitted.fates.some((fate) => fate.includes('短暂空档'))).toBe(true)
  })

  it('固定章节重玩只保留进入本章之前的选择', () => {
    const full = {
      ...DEFAULT_FLAGS,
      goodwill: 4,
      mariaSaved: true,
      mariaFate: 'injured' as const,
      chapter2ToldTruth: true,
      chapter3ToldTruth: true,
      hasPistol: true,
      chapter4LeafletHidden: true,
      chapter4FiredBoth: true,
      luciaReported: false,
      chapter6Ending: 'uprising' as const,
      alvaroFate: 'witness' as const,
      fileHintSeen: true,
    }

    const chapter1 = flagsForChapterStart('chapter1', full)
    expect(chapter1.goodwill).toBe(0)
    expect(chapter1.mariaSaved).toBe(false)
    expect(chapter1.hasPistol).toBe(false)
    expect(chapter1.chapter4LeafletHidden).toBe(false)
    expect(chapter1.chapter6Ending).toBeNull()
    expect(chapter1.fileHintSeen).toBe(true)

    const chapter4 = flagsForChapterStart('chapter4', full)
    expect(chapter4.goodwill).toBe(3)
    expect(chapter4.mariaSaved).toBe(true)
    expect(chapter4.chapter2ToldTruth).toBe(true)
    expect(chapter4.chapter3ToldTruth).toBe(true)
    expect(chapter4.hasPistol).toBe(true)
    expect(chapter4.chapter4LeafletHidden).toBe(false)
    expect(chapter4.chapter4FiredBoth).toBe(false)

    const chapter5 = flagsForChapterStart('chapter5', full)
    expect(chapter5.goodwill).toBe(4)
    expect(chapter5.chapter4LeafletHidden).toBe(true)
    expect(chapter5.chapter4FiredBoth).toBe(true)

    const chapter6 = flagsForChapterStart('chapter6', full)
    expect(chapter6.goodwill).toBe(4)
    expect(chapter6.chapter6Ending).toBeNull()
    expect(chapter6.alvaroFate).toBe('none')
  })

  it('第三观察哨补充距离，并保留前两条观测', () => {
    expect(MISSIONS.chapter4Confirmed.verificationObservation?.post).toBe('C')
    expect(MISSIONS.chapter4Confirmed.verificationObservation?.kind).toBe('distance')
    expect(MISSIONS.chapter4Confirmed.verificationObservation?.label).toBe('距离 0.6 km')
    const body = observationTelegram(MISSIONS.chapter4Confirmed).body.join('\n')
    expect(body).toContain('A 哨：方位 060°。')
    expect(body).toContain('B 哨：距离 3.8 km。')
    expect(body).toContain('C 哨：距离 0.6 km。')
    expect(body).not.toContain('无线电干扰')
  })

  it('归档文件都有抬头与正文', () => {
    for (const doc of Object.values(FILE_DOCS)) {
      expect(doc.header.length).toBeGreaterThan(0)
      expect(doc.title.length).toBeGreaterThan(0)
      expect(doc.body.length).toBeGreaterThan(0)
    }
  })
})

describe('save', () => {
  it('可以规范化默认存档与进度', () => {
    const save = createSaveWithProgress('freeroam')
    const normalized = normalizeSave(save)
    expect(normalized.game).toBe(SAVE_GAME)
    expect(normalized.schema).toBe(SAVE_SCHEMA)
    expect(normalized.progress?.checkpoint).toBe('freeroam')
    expect(normalized.settings.textSpeed).toBe('normal')
  })

  it('旧存档会推断已看章节和已解锁结局', () => {
    const chapter3 = createSaveWithProgress('chapter3')
    const legacy = normalizeSave({ ...chapter3, meta: undefined })
    expect(legacy.meta.seenChapters.prologue).toBe(true)
    expect(legacy.meta.seenChapters.chapter1).toBe(true)
    expect(legacy.meta.seenChapters.chapter2).toBe(true)
    expect(legacy.meta.seenChapters.chapter3).toBe(false)

    const finished = createSaveWithProgress('chapter6_done')
    finished.progress!.completed = true
    finished.progress!.endings = ['uprising']
    finished.progress!.flags.chapter6Ending = 'uprising'
    const legacyFinished = normalizeSave({ ...finished, meta: undefined })
    expect(legacyFinished.meta.hasCompletedStory).toBe(true)
    expect(legacyFinished.meta.endings).toContain('uprising')
    expect(Object.values(legacyFinished.meta.seenChapters).every(Boolean)).toBe(true)
  })

  it('清空存档不会清掉历史记录', () => {
    const legacy = createSaveWithProgress('chapter2')
    legacy.meta.seenChapters.prologue = true
    legacy.meta.seenChapters.chapter1 = true
    legacy.meta.seenChapters.chapter2 = true
    legacy.meta.endings = ['uprising']
    const cleared = createDefaultSave(legacy.meta)
    expect(cleared.progress).toBeNull()
    expect(cleared.meta.seenChapters.chapter2).toBe(true)
    expect(cleared.meta.endings).toEqual(['uprising'])
  })

  it('对话历史只保留最近20条并去掉连续重复', () => {
    let entries = [] as ReturnType<typeof appendDialogueHistory>
    for (let index = 1; index <= DIALOGUE_HISTORY_LIMIT + 5; index += 1) {
      entries = appendDialogueHistory(entries, {
        id: index,
        key: `line-${index}`,
        speaker: '旁白',
        text: `第 ${index} 条`,
      })
    }
    expect(entries).toHaveLength(DIALOGUE_HISTORY_LIMIT)
    expect(entries[0].text).toBe('第 6 条')
    expect(entries[entries.length - 1].text).toBe('第 25 条')

    const duplicate = appendDialogueHistory(entries, {
      id: 26,
      key: 'line-25',
      speaker: '旁白',
      text: '第 25 条',
    })
    expect(duplicate).toEqual(entries)
  })

  it('导出、导入与存档码可以往返', () => {
    const save = createSaveWithProgress('hospital_ready')
    save.settings.musicVolume = 0.31
    const exported = serializeExport(save)
    const imported = parseImport(exported)
    expect(imported.progress?.checkpoint).toBe('hospital_ready')
    expect(imported.settings.musicVolume).toBeCloseTo(0.31)

    const code = encodeSaveCode(save)
    const fromCode = decodeSaveCode(code)
    expect(fromCode.progress?.checkpoint).toBe('hospital_ready')
  })

  it('可以从字节解析存档', () => {
    const save = createSaveWithProgress('newspaper')
    const bytes = new TextEncoder().encode(JSON.stringify(save)).buffer
    const parsed = parseSaveBytes(bytes)
    expect(parsed.progress?.checkpoint).toBe('newspaper')
  })

  it('拒绝别的游戏与更新版本的存档', () => {
    expect(() => normalizeSave({ ...createSaveWithProgress('letter'), game: 'other' })).toThrow()
    expect(() =>
      normalizeSave({ ...createSaveWithProgress('letter'), schema: SAVE_SCHEMA + 1 }),
    ).toThrow()
  })
})
