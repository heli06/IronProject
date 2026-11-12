import { DEFAULT_FLAGS } from '../game/save'
import { useGameSave } from '../game/SaveContext'
import type { AlvaroFate, EndingId, StoryFlags } from '../game/types'
import { Modal } from './Modal'

interface DebugPanelProps {
  open: boolean
  onClose: () => void
}

const FLAG_LABELS: { key: keyof StoryFlags; label: string }[] = [
  { key: 'hasPistol', label: '卡洛斯的手枪' },
  { key: 'luciaReported', label: '已上报露西亚' },
  { key: 'chapter4FiredBoth', label: '第4章打了两个候选点' },
  { key: 'chapter2ToldTruth', label: '第2章对露西亚说实话' },
  { key: 'chapter3ToldTruth', label: '第3章告诉露西亚真相' },
  { key: 'chapter4LeafletHidden', label: '第4章收起传单' },
]

const ENDING_OPTIONS: { value: EndingId | null; label: string }[] = [
  { value: null, label: '无' },
  { value: 'celebrated', label: '归顺之城' },
  { value: 'conquered', label: '被征服之城' },
  { value: 'uprising', label: '起义' },
]

const ALVARO_OPTIONS: { value: AlvaroFate; label: string }[] = [
  { value: 'none', label: '未决定' },
  { value: 'bound', label: '绑起来' },
  { value: 'dead', label: '死亡' },
  { value: 'witness', label: '作证' },
  { value: 'retired', label: '退役' },
  { value: 'promoted', label: '升官' },
]

export function DebugPanel({ open, onClose }: DebugPanelProps) {
  const { save, setProgress, unlockAll } = useGameSave()
  const flags = save.progress?.flags ?? DEFAULT_FLAGS
  const checkpoint = save.progress?.checkpoint ?? 'letter'

  const update = (patch: Partial<StoryFlags>) => {
    void setProgress({
      checkpoint,
      flags: { ...flags, ...patch },
      completed: save.progress?.completed ?? false,
    })
  }

  const setMaria = (fate: StoryFlags['mariaFate']) => {
    update({ mariaFate: fate, mariaSaved: fate === 'injured' })
  }

  const setGoodwill = (value: number) => update({ goodwill: value })

  const resetStoryFlags = () => {
    update({
      ...DEFAULT_FLAGS,
      fileHintSeen: flags.fileHintSeen === true,
    })
  }

  const setUprisingPreset = () => {
    update({
      goodwill: 3,
      mariaSaved: true,
      mariaFate: 'injured',
      hasPistol: true,
      luciaReported: false,
      chapter2ToldTruth: true,
      chapter3ToldTruth: true,
      chapter4LeafletHidden: true,
      chapter4FiredBoth: false,
      chapter6Ending: null,
      alvaroFate: 'none',
    })
  }

  return (
    <Modal
      open={open}
      title="DEBUG · 旗标调整"
      subtitle={`当前检查点：${checkpoint}`}
      onClose={onClose}
      wide
      className="debug-modal"
    >
      <div className="debug-panel">
        <div className="debug-panel-section">
          <div className="debug-panel-label">善意值</div>
          <div className="debug-button-row">
            {[0, 1, 2, 3, 4].map((value) => (
              <button
                key={value}
                type="button"
                className={`btn btn-small ${flags.goodwill === value ? 'btn-primary' : ''}`}
                onClick={() => setGoodwill(value)}
              >
                {value}
              </button>
            ))}
            <span className="debug-value">当前 {flags.goodwill}</span>
          </div>
        </div>

        <div className="debug-panel-section">
          <div className="debug-panel-label">玛丽亚</div>
          <div className="debug-button-row">
            {(['unknown', 'injured', 'killed'] as const).map((fate) => (
              <button
                key={fate}
                type="button"
                className={`btn btn-small ${flags.mariaFate === fate ? 'btn-primary' : ''}`}
                onClick={() => setMaria(fate)}
              >
                {fate === 'unknown' ? '未知' : fate === 'injured' ? '受伤/获救' : '死亡'}
              </button>
            ))}
          </div>
        </div>

        <div className="debug-panel-section">
          <div className="debug-panel-label">剧情旗标</div>
          <div className="debug-flag-grid">
            {FLAG_LABELS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`debug-flag ${flags[key] === true ? 'is-on' : ''}`}
                onClick={() => update({ [key]: !(flags[key] === true) })}
              >
                <span className="debug-flag-light" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="debug-panel-section">
          <div className="debug-panel-label">结局与审判</div>
          <div className="debug-select-row">
            <label>
              结局
              <select
                value={flags.chapter6Ending ?? ''}
                onChange={(event) =>
                  update({
                    chapter6Ending: (event.target.value || null) as EndingId | null,
                  })
                }
              >
                {ENDING_OPTIONS.map((option) => (
                  <option key={option.label} value={option.value ?? ''}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              阿尔瓦罗
              <select
                value={flags.alvaroFate ?? 'none'}
                onChange={(event) =>
                  update({ alvaroFate: event.target.value as AlvaroFate })
                }
              >
                {ALVARO_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="debug-panel-section">
          <div className="debug-panel-label">历史与解锁</div>
          <div className="debug-button-row">
            <button type="button" className="btn btn-small" onClick={() => void unlockAll()}>
              解锁全部结局与章节
            </button>
            <span className="debug-value">已解锁结局 {save.meta.endings.length}/3</span>
          </div>
          <p className="debug-value">解锁后可重玩全部章节，并查看全部结局档案。</p>
        </div>

        <div className="debug-panel-actions">
          <button type="button" className="btn btn-small" onClick={setUprisingPreset}>
            全面起义预设
          </button>
          <button type="button" className="btn btn-small" onClick={resetStoryFlags}>
            重置剧情旗标
          </button>
        </div>
      </div>
    </Modal>
  )
}
