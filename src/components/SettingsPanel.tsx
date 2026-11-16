import { useEffect, useRef, useState } from 'react'
import { useGameSave } from '../game/SaveContext'
import { isIqiyiEnvironment } from '../game/iqiyi'
import { formatSavedAt } from '../game/save'
import { Modal } from './Modal'

interface SettingsPanelProps {
  open: boolean
  onClose: () => void
  onCleared?: () => void
}

export function SettingsPanel({ open, onClose, onCleared }: SettingsPanelProps) {
  const {
    save,
    canSave,
    error,
    saving,
    lastSavedAt,
    updateSettings,
    retryLoad,
    exportFile,
    copySaveCode,
    importText,
    importCode,
    clearProgress,
    clearSave,
  } = useGameSave()
  const settings = save.settings
  const [message, setMessage] = useState('')
  const [codeOpen, setCodeOpen] = useState(false)
  const [code, setCode] = useState('')
  const [clearOpen, setClearOpen] = useState(false)
  const [clearAllOpen, setClearAllOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const clearRef = useRef<HTMLDivElement>(null)
  const clearAllRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (clearOpen) clearRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [clearOpen])

  useEffect(() => {
    if (clearAllOpen) clearAllRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [clearAllOpen])

  const notify = (text: string) => {
    setMessage(text)
  }

  const handleClose = () => {
    setCodeOpen(false)
    setClearOpen(false)
    setClearAllOpen(false)
    setMessage('')
    onClose()
  }

  const handleRetry = async () => {
    if (busy) return
    setBusy(true)
    try {
      await retryLoad()
      notify('已重新读取存档。')
    } catch {
      notify('存档仍然不可用。')
    } finally {
      setBusy(false)
    }
  }

  const handleExport = () => {
    exportFile()
    notify('存档文件已开始下载。')
  }

  const handleCopyCode = async () => {
    try {
      await copySaveCode()
      notify('存档码已复制到剪贴板。')
    } catch {
      notify('复制失败，请改用导出文件。')
    }
  }

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      const text = await file.text()
      await importText(text)
      notify('存档已导入。')
    } catch (err) {
      notify(err instanceof Error ? err.message : '存档文件无法读取。')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleImportCode = async () => {
    if (!code.trim()) {
      notify('请先粘贴存档码。')
      return
    }
    setBusy(true)
    try {
      await importCode(code)
      setCode('')
      setCodeOpen(false)
      notify('存档码导入成功。')
    } catch (err) {
      notify(err instanceof Error ? err.message : '存档码无法解析。')
    } finally {
      setBusy(false)
    }
  }

  const handleClear = async () => {
    setBusy(true)
    try {
      await clearProgress()
      setClearOpen(false)
      notify('当前进度已清除，设置保留。')
    } catch {
      notify('清除失败，请稍后再试。')
    } finally {
      setBusy(false)
    }
  }

  const handleClearAll = async () => {
    setBusy(true)
    try {
      await clearSave()
      setClearAllOpen(false)
      setClearOpen(false)
      notify('存档已清空，设置已恢复默认。')
      onCleared?.()
    } catch {
      notify('清空失败，请稍后再试。')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      title="设置"
      subtitle="阅读、声音与存档"
      onClose={handleClose}
      footer={
        <div className="row">
          <span className="spacer" />
          <button type="button" className="btn btn-primary" onClick={handleClose}>
            完成
          </button>
        </div>
      }
    >
      <section className="settings-section">
        <h3 className="settings-section-title">阅读与动效</h3>
        <div className="setting-row">
          <div className="setting-copy">
            <div className="setting-label">文字速度</div>
            <div className="setting-desc">打字机效果的推进速度，点击对话可直接显示整句。</div>
          </div>
          <div className="segmented">
            {[
              ['slow', '慢'],
              ['normal', '中'],
              ['fast', '快'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={settings.textSpeed === value ? 'is-active' : ''}
                onClick={() => updateSettings({ textSpeed: value as typeof settings.textSpeed })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="setting-row">
          <div className="setting-copy">
            <div className="setting-label">减少动效</div>
            <div className="setting-desc">关闭灯泡闪烁、推近、震动等持续动画。</div>
          </div>
          <button
            type="button"
            className={`switch ${settings.reduceMotion ? 'is-on' : ''}`}
            onClick={() => updateSettings({ reduceMotion: !settings.reduceMotion })}
            aria-pressed={settings.reduceMotion}
            aria-label="减少动效"
          />
        </div>
      </section>

      <section className="settings-section">
        <h3 className="settings-section-title">声音</h3>
        <div className="setting-row">
          <div className="setting-copy">
            <div className="setting-label">静音</div>
            <div className="setting-desc">同时关闭音乐、环境声与音效。</div>
          </div>
          <button
            type="button"
            className={`switch ${settings.muted ? 'is-on' : ''}`}
            onClick={() => updateSettings({ muted: !settings.muted })}
            aria-pressed={settings.muted}
            aria-label="静音"
          />
        </div>
        <div className="setting-row">
          <div className="setting-copy">
            <div className="setting-label">音乐音量</div>
            <div className="setting-desc">标题、炮塔与结尾的背景音乐。</div>
          </div>
          <div className="volume-wrap">
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(settings.musicVolume * 100)}
              onChange={(event) => updateSettings({ musicVolume: Number(event.target.value) / 100 })}
              aria-label="音乐音量"
            />
            <span className="volume-value">{Math.round(settings.musicVolume * 100)}</span>
          </div>
        </div>
        <div className="setting-row">
          <div className="setting-copy">
            <div className="setting-label">音效音量</div>
            <div className="setting-desc">打字机、电报、按钮、炮击与环境低频。</div>
          </div>
          <div className="volume-wrap">
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(settings.sfxVolume * 100)}
              onChange={(event) => updateSettings({ sfxVolume: Number(event.target.value) / 100 })}
              aria-label="音效音量"
            />
            <span className="volume-value">{Math.round(settings.sfxVolume * 100)}</span>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <h3 className="settings-section-title">存档</h3>
        <div className="save-note">
          {isIqiyiEnvironment()
            ? '在爱奇艺 App 内运行时使用端内 Storage。'
            : '在幻光播放页或官方 App 中运行时使用云存档；在其他网站运行时，SDK 会自动改为本机存档。'}
          本作只有一个存档位。清理浏览器数据或更换设备前，请先导出备份。
          {saving ? ' 正在保存……' : lastSavedAt ? ` 最近保存：${formatSavedAt(lastSavedAt)}。` : ''}
        </div>
        {error ? (
          <div className="save-error">
            {error}
            <div className="save-actions">
              <button type="button" className="btn btn-small" onClick={handleRetry} disabled={busy}>
                重试读取存档
              </button>
            </div>
          </div>
        ) : null}
        {!canSave && !error ? <div className="save-error">当前无法写入存档，进度只保存在本次页面内。</div> : null}

        <div className="save-actions">
          <button type="button" className="btn btn-small" onClick={handleExport}>
            导出存档文件
          </button>
          <button type="button" className="btn btn-small" onClick={() => fileRef.current?.click()}>
            导入存档文件
          </button>
          <button type="button" className="btn btn-small" onClick={handleCopyCode}>
            复制存档码
          </button>
          <button type="button" className="btn btn-small" onClick={() => setCodeOpen((value) => !value)}>
            从存档码导入
          </button>
          <button type="button" className="btn btn-small btn-danger" onClick={() => setClearOpen(true)}>
            清除当前进度
          </button>
          <button type="button" className="btn btn-small btn-danger" onClick={() => setClearAllOpen(true)}>
            清空存档
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />

        {codeOpen ? (
          <div>
            <textarea
              className="save-code-area"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="把导出的存档码粘贴到这里"
              spellCheck={false}
            />
            <div className="save-actions">
              <button type="button" className="btn btn-small btn-primary" onClick={handleImportCode} disabled={busy}>
                导入这份存档码
              </button>
              <button type="button" className="btn btn-small" onClick={() => setCode('')}>
                清空输入
              </button>
            </div>
          </div>
        ) : null}

        {clearOpen ? (
          <div className="save-error" ref={clearRef}>
            确定清除当前进度吗？设置会保留，已导出的存档不受影响。
            <div className="save-actions">
              <button type="button" className="btn btn-small btn-danger" onClick={handleClear} disabled={busy}>
                确定清除
              </button>
              <button type="button" className="btn btn-small" onClick={() => setClearOpen(false)}>
                取消
              </button>
            </div>
          </div>
        ) : null}

        {clearAllOpen ? (
          <div className="save-error" ref={clearAllRef}>
            确定清空存档吗？当前进度和设置会恢复默认；已解锁结局、已看过的章节和跳过对话资格会保留。
            <div className="save-actions">
              <button type="button" className="btn btn-small btn-danger" onClick={handleClearAll} disabled={busy}>
                确定清空存档
              </button>
              <button type="button" className="btn btn-small" onClick={() => setClearAllOpen(false)}>
                取消
              </button>
            </div>
          </div>
        ) : null}

        {message ? <div className="save-note">{message}</div> : null}
      </section>
    </Modal>
  )
}
