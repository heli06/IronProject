import { useState } from 'react'

import { useGameSave } from '../game/SaveContext'
import { MenuIcon, SpeakerOffIcon, SpeakerOnIcon } from './Icons'
import { Modal } from './Modal'

export function SoundToggleButton() {
  const { save, updateSettings } = useGameSave()
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={() => updateSettings({ muted: !save.settings.muted })}
      aria-label={save.settings.muted ? '声音：关' : '声音：开'}
      title={save.settings.muted ? '声音：关' : '声音：开'}
    >
      {save.settings.muted ? <SpeakerOffIcon /> : <SpeakerOnIcon />}
    </button>
  )
}

interface PauseMenuButtonProps {
  onOpenSettings: () => void
  onExitToTitle: () => void
  onOpenChange?: (open: boolean) => void
  subtitle?: string
}

export function PauseMenuButton({
  onOpenSettings,
  onExitToTitle,
  onOpenChange,
  subtitle = '',
}: PauseMenuButtonProps) {
  const [open, setOpenState] = useState(false)
  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
  }

  return (
    <>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setOpen(true)}
        aria-label="菜单"
        title="菜单"
      >
        <MenuIcon />
      </button>
      <Modal open={open} title="暂停" subtitle={subtitle} onClose={() => setOpen(false)}>
        <div className="pause-list">
          <button type="button" className="btn" onClick={() => setOpen(false)}>
            继续
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setOpen(false)
              onOpenSettings()
            }}
          >
            设置
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setOpen(false)
              onExitToTitle()
            }}
          >
            返回标题
          </button>
        </div>
        <p className="modal-copy muted">
          当前检查点会保留。返回标题后可以从最近的检查点继续。
        </p>
      </Modal>
    </>
  )
}
