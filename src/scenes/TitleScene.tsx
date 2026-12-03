import { useState } from 'react'
import { useGameSave } from '../game/SaveContext'
import { checkpointLabel, formatSavedAt } from '../game/save'
import { UI_COPY } from '../content/copy'
import { ENDING_META } from '../content/endings'
import type { EndingId } from '../game/types'
import { Modal } from '../components/Modal'
import { SpeakerOffIcon, SpeakerOnIcon } from '../components/Icons'
import bgTurret from '../../assets/images/bg-turret.webp'

interface TitleSceneProps {
  onStartNew: () => void
  onContinue: () => void
  onStartChapter1: () => void
  onStartChapter2: () => void
  onStartChapter3: () => void
  onStartChapter4: () => void
  onStartChapter5: () => void
  onStartChapter6: () => void
  onViewEnding: (ending: EndingId) => void
  onSettings: () => void
  onAbout: () => void
  onAudioDiagnostics?: () => void
  debugUnlockAll?: boolean
}

export function TitleScene({
  onStartNew,
  onContinue,
  onStartChapter1,
  onStartChapter2,
  onStartChapter3,
  onStartChapter4,
  onStartChapter5,
  onStartChapter6,
  onViewEnding,
  onSettings,
  onAbout,
  onAudioDiagnostics,
  debugUnlockAll = false,
}: TitleSceneProps) {
  const { save, canSave, error, saving, retryLoad, updateSettings } = useGameSave()
  const progress = save.progress
  const checkpoint = progress?.checkpoint
  const chapter6Done = checkpoint === 'chapter6_done'
  const chapter6Started =
    Boolean(checkpoint?.startsWith('chapter6')) && checkpoint !== 'chapter6_done'
  const chapter5Done = checkpoint === 'chapter5_done'
  const chapter5Started =
    Boolean(checkpoint?.startsWith('chapter5')) && checkpoint !== 'chapter5_done'
  const chapter4Done = checkpoint === 'chapter4_done'
  const chapter4Started =
    Boolean(checkpoint?.startsWith('chapter4')) && checkpoint !== 'chapter4_done'
  const chapter3Done = checkpoint === 'chapter3_done'
  const chapter3Started =
    Boolean(checkpoint?.startsWith('chapter3')) && checkpoint !== 'chapter3_done'
  const chapter2Done = checkpoint === 'chapter2_done'
  const chapter2Started =
    Boolean(checkpoint?.startsWith('chapter2')) && checkpoint !== 'chapter2_done'
  const chapter1Done = checkpoint === 'chapter1_done'
  const chapter1Started =
    (Boolean(checkpoint?.startsWith('chapter1')) && checkpoint !== 'chapter1_done') ||
    checkpoint === 'completed'
  const chapter5Completed = chapter5Done || chapter6Started || chapter6Done
  const chapter4Completed = chapter4Done || chapter5Started || chapter5Completed
  const chapter3Completed = chapter3Done || chapter4Started || chapter4Completed
  const chapter2Completed = chapter2Done || chapter3Started || chapter3Completed
  const chapter1Completed = chapter1Done || chapter2Started || chapter2Completed
  const prologueDone =
    chapter1Started || chapter1Completed || progress?.completed === true
  const completed = prologueDone
  const hasProgress = Boolean(progress)
  const [newGameOpen, setNewGameOpen] = useState(false)
  const [chaptersOpen, setChaptersOpen] = useState(false)
  const [endingsOpen, setEndingsOpen] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const currentEnding = progress?.flags.chapter6Ending
  const unlockedEndings = Array.from(
    new Set([
      ...save.meta.endings,
      ...(progress?.endings ?? []),
      ...(currentEnding ? [currentEnding] : []),
    ]),
  )
  const endingTitle = currentEnding ? ENDING_META[currentEnding]?.title : null

  const requestNewGame = () => {
    if (hasProgress) {
      setNewGameOpen(true)
      return
    }
    onStartNew()
  }

  const confirmNewGame = () => {
    setNewGameOpen(false)
    setChaptersOpen(false)
    onStartNew()
  }

  const startFromChapter = () => {
    setChaptersOpen(false)
    requestNewGame()
  }

  const startChapter1 = () => {
    setChaptersOpen(false)
    onStartChapter1()
  }

  const continueChapter1 = () => {
    setChaptersOpen(false)
    onContinue()
  }

  const startChapter2 = () => {
    setChaptersOpen(false)
    onStartChapter2()
  }

  const continueChapter2 = () => {
    setChaptersOpen(false)
    onContinue()
  }

  const startChapter3 = () => {
    setChaptersOpen(false)
    onStartChapter3()
  }

  const continueChapter3 = () => {
    setChaptersOpen(false)
    onContinue()
  }

  const startChapter4 = () => {
    setChaptersOpen(false)
    onStartChapter4()
  }

  const continueChapter4 = () => {
    setChaptersOpen(false)
    onContinue()
  }

  const startChapter5 = () => {
    setChaptersOpen(false)
    onStartChapter5()
  }

  const continueChapter5 = () => {
    setChaptersOpen(false)
    onContinue()
  }

  const startChapter6 = () => {
    setChaptersOpen(false)
    onStartChapter6()
  }

  const continueChapter6 = () => {
    setChaptersOpen(false)
    onContinue()
  }



  const handleRetry = async () => {
    if (retrying) return
    setRetrying(true)
    try {
      await retryLoad()
    } finally {
      setRetrying(false)
    }
  }

  const toggleMute = () => {
    updateSettings({ muted: !save.settings.muted })
  }

  return (
    <section className="title-scene scene-root with-art">
      <div className="title-backdrop" aria-hidden="true">
        <img className="title-bg-art" src={bgTurret} alt="" draggable={false} />
        <div className="title-wall" />
        <div className="title-ribs" />
        <div className="title-pipe title-pipe-left" />
        <div className="title-pipe title-pipe-right" />
        <div className="title-lamp">
          <span className="title-lamp-cord" />
          <span className="title-lamp-bulb" />
        </div>
        <div className="title-map-table" />
        <div className="title-dust">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="title-vignette" />
      </div>

      <div className="title-topbar">
        <span
          className="title-mark"
          role="button"
          tabIndex={0}
          title="音频自检"
          onClick={onAudioDiagnostics}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') onAudioDiagnostics?.()
          }}
        >
          铁巢 · 炮组记录
        </span>
        <div className="top-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleMute}
            aria-label={save.settings.muted ? '声音：关' : '声音：开'}
            title={save.settings.muted ? '声音：关' : '声音：开'}
          >
            {save.settings.muted ? <SpeakerOffIcon /> : <SpeakerOnIcon />}
          </button>
        </div>
      </div>

      <main className="title-content">
        <div className="title-kicker">王历四十七年 · 北陆边境</div>
        <h1 className="game-title">炮塔之下</h1>
        <div className="game-subtitle">BENEATH THE TURRET</div>
        <div className="title-rule">
          <span />
        </div>

        <div className="title-menu">
          {chapter6Done ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onContinue}>
                查看结局
              </button>
              <div className="title-progress">
                {endingTitle ? `结局：${endingTitle}` : '第6章已完成'}
              </div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setEndingsOpen(true)}>
                结局档案
              </button>
              <button type="button" className="btn title-secondary-btn" onClick={onStartChapter6}>
                重玩第6章
              </button>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
            </>
          ) : chapter6Started ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onContinue}>
                继续第6章
              </button>
              <div className="title-progress">
                {checkpointLabel(checkpoint ?? 'chapter6')}
                {save.savedAt ? ` · ${formatSavedAt(save.savedAt)}` : ''}
              </div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
            </>
          ) : chapter5Done ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onStartChapter6}>
                进入第6章
              </button>
              <div className="title-progress">第5章已完成</div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
              <button type="button" className="btn title-secondary-btn" onClick={onStartChapter5}>
                重玩第5章
              </button>
            </>
          ) : chapter5Started ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onContinue}>
                继续第5章
              </button>
              <div className="title-progress">
                {checkpointLabel(checkpoint ?? 'chapter5')}
                {save.savedAt ? ` · ${formatSavedAt(save.savedAt)}` : ''}
              </div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
            </>
          ) : chapter4Done ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onStartChapter5}>
                进入第5章
              </button>
              <div className="title-progress">第4章已完成</div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
              <button type="button" className="btn title-secondary-btn" onClick={onStartChapter4}>
                重玩第4章
              </button>
            </>
          ) : chapter4Started ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onContinue}>
                继续第4章
              </button>
              <div className="title-progress">
                {checkpointLabel(checkpoint ?? 'chapter4')}
                {save.savedAt ? ` · ${formatSavedAt(save.savedAt)}` : ''}
              </div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
            </>
          ) : chapter3Done ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onStartChapter4}>
                进入第4章
              </button>
              <div className="title-progress">第3章已完成</div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
              <button type="button" className="btn title-secondary-btn" onClick={onStartChapter3}>
                重玩第3章
              </button>
            </>
          ) : chapter3Started ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onContinue}>
                继续第3章
              </button>
              <div className="title-progress">
                {checkpointLabel(checkpoint ?? 'chapter3')}
                {save.savedAt ? ` · ${formatSavedAt(save.savedAt)}` : ''}
              </div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
            </>
          ) : chapter2Done ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onStartChapter3}>
                进入第3章
              </button>
              <div className="title-progress">第2章已完成</div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
              <button type="button" className="btn title-secondary-btn" onClick={onStartChapter2}>
                重玩第2章
              </button>
            </>
          ) : chapter2Started ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onContinue}>
                继续第2章
              </button>
              <div className="title-progress">
                {checkpointLabel(checkpoint ?? 'chapter2')}
                {save.savedAt ? ` · ${formatSavedAt(save.savedAt)}` : ''}
              </div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
            </>
          ) : chapter1Done ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onStartChapter2}>
                进入第2章
              </button>
              <div className="title-progress">第1章已完成</div>
              <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
                章节选择
              </button>
              <button type="button" className="btn title-secondary-btn" onClick={requestNewGame}>
                重玩序章
              </button>
            </>
          ) : chapter1Started ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onContinue}>
                继续第1章
              </button>
              <div className="title-progress">
                {checkpointLabel(checkpoint ?? 'chapter1')}
                {save.savedAt ? ` · ${formatSavedAt(save.savedAt)}` : ''}
              </div>
              <button type="button" className="btn title-secondary-btn" onClick={requestNewGame}>
                重玩序章
              </button>
            </>
          ) : hasProgress ? (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onContinue}>
                {UI_COPY.continueGame}
              </button>
              <div className="title-progress">
                {checkpointLabel(progress!.checkpoint)}
                {save.savedAt ? ` · ${formatSavedAt(save.savedAt)}` : ''}
              </div>
              <button type="button" className="btn title-secondary-btn" onClick={requestNewGame}>
                {UI_COPY.startNewGame}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-primary title-main-btn" onClick={onStartNew}>
                {UI_COPY.startGame}
              </button>
              <div className="title-progress">序章 · 校射</div>
            </>
          )}

          {!chapter6Done && unlockedEndings.length > 0 ? (
            <button type="button" className="btn title-secondary-btn" onClick={() => setEndingsOpen(true)}>
              结局档案
            </button>
          ) : null}

          {debugUnlockAll ? (
            <button type="button" className="btn title-secondary-btn" onClick={() => setChaptersOpen(true)}>
              DEBUG · 章节选择
            </button>
          ) : null}

          {!canSave && error ? (
            <div className="title-warning">
              <p>{error}</p>
              <button type="button" className="btn btn-small" onClick={handleRetry} disabled={retrying}>
                {retrying ? '正在重试……' : '重试存档'}
              </button>
            </div>
          ) : null}
          {saving ? <div className="title-saving">正在保存……</div> : null}

          <div className="title-links">
            <button type="button" onClick={onSettings}>
              设置
            </button>
            <span>·</span>
            <button type="button" onClick={onAbout}>
              关于
            </button>
            <span>·</span>
            <button type="button" onClick={() => setExitOpen(true)}>
              离开炮塔
            </button>
          </div>
        </div>
      </main>

      <footer className="title-footer">
        <button type="button" className="audio-credit" onClick={onAbout}>
          {UI_COPY.audioCredit}
        </button>
        <span className="version">v1.0.3 · 全六章</span>
      </footer>

      <Modal
        open={newGameOpen}
        title={completed ? '重玩序章' : UI_COPY.startNewGame}
        subtitle="当前进度会被新的征召记录覆盖"
        onClose={() => setNewGameOpen(false)}
        footer={
          <div className="row">
            <span className="spacer" />
            <button type="button" className="btn btn-ghost" onClick={() => setNewGameOpen(false)}>
              取消
            </button>
            <button type="button" className="btn btn-primary" onClick={confirmNewGame}>
              覆盖并开始
            </button>
          </div>
        }
      >
        <p className="modal-copy">
          {completed
            ? '序章完成记录会被新的进度覆盖。设置与已导出的存档不受影响。'
            : `当前进度停留在「${progress ? checkpointLabel(progress.checkpoint) : '序章'}」。确定要从征召信重新开始吗？`}
        </p>
      </Modal>

      <Modal
        open={chaptersOpen}
        title="章节选择"
        subtitle="已解锁的章节与重玩入口"
        onClose={() => setChaptersOpen(false)}
      >
        <div className="chapter-list">
          <div className="chapter-card">
            <div>
              <div className="chapter-card-kicker">序章</div>
              <div className="chapter-card-title">校射</div>
              <div className="chapter-card-meta">石桥镇 · 王历四十七年九月</div>
            </div>
            <div className="chapter-card-side">
              <span className={`chapter-state ${completed ? 'done' : ''}`}>
                {completed ? '已完成' : progress ? '进行中' : '未开始'}
              </span>
              <button type="button" className="btn btn-small" onClick={startFromChapter}>
                从征召信重玩
              </button>
            </div>
          </div>
          <div className="chapter-card">
            <div>
              <div className="chapter-card-kicker">第1章</div>
              <div className="chapter-card-title">圣安东</div>
              <div className="chapter-card-meta">圣安东 · 王历四十七年九月</div>
            </div>
            <div className="chapter-card-side">
              <span className={`chapter-state ${chapter1Completed ? 'done' : ''}`}>
                {chapter1Completed ? '已完成' : chapter1Started ? '进行中' : '未开始'}
              </span>
              <button
                type="button"
                className="btn btn-small"
                onClick={chapter1Completed ? startChapter1 : chapter1Started ? continueChapter1 : startChapter1}
                disabled={!debugUnlockAll && !prologueDone}
              >
                {chapter1Completed ? '重玩第1章' : chapter1Started ? '继续第1章' : '开始第1章'}
              </button>
            </div>
          </div>
          <div className="chapter-card">
            <div>
              <div className="chapter-card-kicker">第2章</div>
              <div className="chapter-card-title">海峡</div>
              <div className="chapter-card-meta">圣安东海峡 · 王历四十七年九月</div>
            </div>
            <div className="chapter-card-side">
              <span className={`chapter-state ${chapter2Completed ? 'done' : ''}`}>
                {chapter2Completed ? '已完成' : chapter2Started ? '进行中' : '未开始'}
              </span>
              <button
                type="button"
                className="btn btn-small"
                onClick={chapter2Completed ? startChapter2 : chapter2Started ? continueChapter2 : startChapter2}
                disabled={!debugUnlockAll && !chapter1Completed}
              >
                {chapter2Completed ? '重玩第2章' : chapter2Started ? '继续第2章' : '开始第2章'}
              </button>
            </div>
          </div>
          <div className="chapter-card">
            <div>
              <div className="chapter-card-kicker">第3章</div>
              <div className="chapter-card-title">别离</div>
              <div className="chapter-card-meta">圣安东 · 王历四十七年九月</div>
            </div>
            <div className="chapter-card-side">
              <span className={`chapter-state ${chapter3Completed ? 'done' : ''}`}>
                {chapter3Completed ? '已完成' : chapter3Started ? '进行中' : '未开始'}
              </span>
              <button
                type="button"
                className="btn btn-small"
                onClick={chapter3Completed ? startChapter3 : chapter3Started ? continueChapter3 : startChapter3}
                disabled={!debugUnlockAll && !chapter2Completed}
              >
                {chapter3Completed ? '重玩第3章' : chapter3Started ? '继续第3章' : '开始第3章'}
              </button>
            </div>
          </div>
          <div className="chapter-card">
            <div>
              <div className="chapter-card-kicker">第4章</div>
              <div className="chapter-card-title">装甲反冲击</div>
              <div className="chapter-card-meta">圣安东 · 王历四十七年九月</div>
            </div>
            <div className="chapter-card-side">
              <span className={`chapter-state ${chapter4Completed ? 'done' : ''}`}>
                {chapter4Completed ? '已完成' : chapter4Started ? '进行中' : '未开始'}
              </span>
              <button
                type="button"
                className="btn btn-small"
                onClick={chapter4Completed ? startChapter4 : chapter4Started ? continueChapter4 : startChapter4}
                disabled={!debugUnlockAll && !chapter3Completed}
              >
                {chapter4Completed ? '重玩第4章' : chapter4Started ? '继续第4章' : '开始第4章'}
              </button>
            </div>
          </div>
          <div className="chapter-card">
            <div>
              <div className="chapter-card-kicker">第5章</div>
              <div className="chapter-card-title">攻坚</div>
              <div className="chapter-card-meta">圣安东外围 · 王历四十七年十月</div>
            </div>
            <div className="chapter-card-side">
              <span className={`chapter-state ${chapter5Completed ? 'done' : ''}`}>
                {chapter5Completed ? '已完成' : chapter5Started ? '进行中' : '未开始'}
              </span>
              <button
                type="button"
                className="btn btn-small"
                onClick={chapter5Completed ? startChapter5 : chapter5Started ? continueChapter5 : startChapter5}
                disabled={!debugUnlockAll && !chapter4Completed}
              >
                {chapter5Completed ? '重玩第5章' : chapter5Started ? '继续第5章' : '开始第5章'}
              </button>
            </div>
          </div>
          <div className="chapter-card">
            <div>
              <div className="chapter-card-kicker">第6章</div>
              <div className="chapter-card-title">最后一夜</div>
              <div className="chapter-card-meta">阿尔塔米拉 · 王历四十七年十月</div>
            </div>
            <div className="chapter-card-side">
              <span className={`chapter-state ${chapter6Done ? 'done' : ''}`}>
                {chapter6Done ? '已完成' : chapter6Started ? '进行中' : '未开始'}
              </span>
              <button
                type="button"
                className="btn btn-small"
                onClick={chapter6Done ? startChapter6 : chapter6Started ? continueChapter6 : startChapter6}
                disabled={!debugUnlockAll && !chapter5Completed}
              >
                {chapter6Done ? '重玩第6章' : chapter6Started ? '继续第6章' : '开始第6章'}
              </button>
            </div>
          </div>
        </div>
        <p className="modal-copy muted">
          第1章至第6章已开放；主结局可在结局档案中重看。
          从固定章节重玩时，会保留前面章节的选择，本章及之后重新选择。
        </p>
      </Modal>

      <Modal
        open={endingsOpen}
        title="结局档案"
        subtitle="主结局可在重玩第6章时重新达成"
        onClose={() => setEndingsOpen(false)}
      >
        <div className="ending-archive">
          {(Object.keys(ENDING_META) as EndingId[]).map((id) => {
            const ending = ENDING_META[id]
            const unlocked = unlockedEndings.includes(id)
            return (
              <div className={`ending-archive-card ${unlocked ? 'is-unlocked' : ''}`} key={id}>
                <div className="ending-archive-kicker">{ending.kicker}</div>
                <div className="ending-archive-title">{unlocked ? ending.title : '未达成'}</div>
                <p>{unlocked ? ending.summary : '完成对应路线后解锁。'}</p>
                {unlocked ? (
                  <button
                    type="button"
                    className="btn btn-small ending-archive-button"
                    onClick={() => onViewEnding(id)}
                  >
                    查看结局
                  </button>
                ) : null}
              </div>
            )
          })}
        </div>
      </Modal>

      <Modal
        open={exitOpen}
        title="离开炮塔"
        subtitle="网页版无法替你关闭标签页"
        onClose={() => setExitOpen(false)}
        footer={
          <div className="row">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                window.close()
              }}
            >
              尝试关闭页面
            </button>
            <span className="spacer" />
            <button type="button" className="btn btn-primary" onClick={() => setExitOpen(false)}>
              返回标题
            </button>
          </div>
        }
      >
        <p className="modal-copy">
          浏览器不会允许网页自行关闭不是它打开的标签页。你可以直接关闭这个标签页，或留在标题页。
        </p>
      </Modal>
    </section>
  )
}
