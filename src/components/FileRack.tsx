import type { PaperDoc } from '../content/files'
import { FileIcon, NewspaperIcon, ReportIcon, TelegramIcon } from './Icons'

const GROUPS: { kind: PaperDoc['kind']; label: string }[] = [
  { kind: 'telegram', label: '电传' },
  { kind: 'report', label: '前线报告' },
  { kind: 'newspaper', label: '报纸' },
  { kind: 'note', label: '笔记' },
]

function KindIcon({ kind }: { kind: PaperDoc['kind'] }) {
  if (kind === 'telegram') return <TelegramIcon width={15} height={15} />
  if (kind === 'report') return <ReportIcon width={15} height={15} />
  if (kind === 'newspaper') return <NewspaperIcon width={15} height={15} />
  return <FileIcon width={15} height={15} />
}

interface FileRackProps {
  docs: PaperDoc[]
  open: boolean
  onClose: () => void
  onSelect: (doc: PaperDoc) => void
}

export function FileRack({ docs, open, onClose, onSelect }: FileRackProps) {
  if (!open) return null

  return (
    <div className="file-rack-layer">
      <button type="button" className="file-rack-backdrop" onClick={onClose} aria-label="关闭文件架" />
      <aside className="file-rack" role="dialog" aria-modal="true" aria-label="文件架">
        <header className="file-rack-header">
          <div>
            <div className="file-rack-kicker">FILES / 铁巢炮组</div>
            <h2 className="file-rack-title">文件架</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="关闭文件架">
            <svg width="14" height="14" viewBox="0 0 15 15" aria-hidden="true">
              <path d="M2 2l11 11M13 2L2 13" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </button>
        </header>

        <div className="file-rack-body">
          {GROUPS.map((group) => {
            const items = docs.filter((doc) => doc.kind === group.kind)
            if (!items.length) return null
            return (
              <section className="file-group" key={group.kind}>
                <div className="file-group-label">{group.label}</div>
                {items.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    className="file-item"
                    onClick={() => onSelect(doc)}
                  >
                    <span className="file-item-icon">
                      <KindIcon kind={doc.kind} />
                    </span>
                    <span className="file-item-copy">
                      <span className="file-item-title">{doc.title.replace(/\n/g, ' ')}</span>
                      <span className="file-item-meta">{doc.meta || doc.footer || doc.header}</span>
                    </span>
                  </button>
                ))}
              </section>
            )
          })}
          {!docs.length ? <p className="file-rack-empty">文件架还是空的。</p> : null}
        </div>

        <footer className="file-rack-footer">
          <span>所有命令与报告均按原样归档</span>
          <span className="mono">E-01</span>
        </footer>
      </aside>
    </div>
  )
}
