import { useEffect, type ReactNode } from 'react'
import { audio } from '../game/audio'
import type { PaperDoc } from '../content/files'
import type { NewspaperData } from '../content/newspapers'

export function PaperContent({ doc, className = '' }: { doc: PaperDoc; className?: string }) {
  const classes = [
    'paper-sheet',
    doc.kind,
    doc.id === 'assignment' ? 'letter' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={classes}>
      <div className="paper-header">{doc.header}</div>
      <h2 className="paper-title">{doc.title}</h2>
      {doc.meta ? <div className="paper-meta">{doc.meta}</div> : null}
      <div className="paper-body">
        {doc.body.map((paragraph, index) => (
          <p key={`${doc.id}-${index}`} className={index === 0 ? 'paper-lead' : undefined}>
            {paragraph}
          </p>
        ))}
      </div>
      {doc.signature ? <div className="paper-signature">{doc.signature}</div> : null}
      {doc.stamp ? <div className="paper-stamp">{doc.stamp}</div> : null}
      {doc.footer ? <div className="paper-footer">{doc.footer}</div> : null}
    </article>
  )
}

function OverlayClose({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      className="icon-btn paper-overlay-close"
      onClick={onClose}
      aria-label="关闭"
    >
      <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
        <path d="M2 2l11 11M13 2L2 13" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    </button>
  )
}

interface PaperReadOverlayProps {
  doc: PaperDoc
  onClose: () => void
  closeLabel?: string
  hint?: string
  children?: ReactNode
}

export function PaperReadOverlay({
  doc,
  onClose,
  closeLabel = '放回文件架',
  hint,
  children,
}: PaperReadOverlayProps) {
  useEffect(() => {
    audio.playSfx('papers', { volume: 0.55, duration: 0.9 })
  }, [])

  return (
    <div className="paper-overlay" role="dialog" aria-modal="true" aria-label={doc.title}>
      <OverlayClose onClose={onClose} />
      <div className="paper-scroll">
        <PaperContent doc={doc} />
      </div>
      {children}
      <div className="paper-actions">
        {hint ? <span className="paper-hint">{hint}</span> : null}
        <button type="button" className="btn btn-primary paper-close" onClick={onClose}>
          {closeLabel}
        </button>
      </div>
    </div>
  )
}

function PaperBlock({ block, photo }: { block: NewspaperData['blocks'][number]; photo?: string }) {
  if (block.kind === 'photo') {
    const isMachine = block.caption?.includes('铁巢')
    return (
      <figure className="newspaper-block photo">
        <div
          className={`newspaper-photo ${photo ? '' : `placeholder ${isMachine ? 'placeholder-machine' : 'placeholder-crowd'}`}`}
        >
          {photo ? (
            <img src={photo} alt={block.caption || ''} loading="lazy" draggable={false} />
          ) : null}
        </div>
        {block.caption ? <figcaption className="newspaper-caption">{block.caption}</figcaption> : null}
      </figure>
    )
  }

  return (
    <section className={`newspaper-block ${block.kind}`}>
      {block.kicker ? <div className="newspaper-block-kicker">{block.kicker}</div> : null}
      {block.title ? <h3 className="newspaper-block-title">{block.title}</h3> : null}
      {block.paragraphs?.map((paragraph, index) => (
        <p key={`${block.title || block.kind}-${index}`}>{paragraph}</p>
      ))}
    </section>
  )
}

interface NewspaperViewProps {
  paper: NewspaperData
  onClose: () => void
  closeLabel?: string
}

export function NewspaperView({ paper, onClose, closeLabel = '放下报纸' }: NewspaperViewProps) {
  useEffect(() => {
    audio.playSfx('papers', { volume: 0.7, duration: 1.1 })
  }, [])

  return (
    <div className="paper-overlay newspaper-overlay" role="dialog" aria-modal="true" aria-label={paper.headline}>
      <OverlayClose onClose={onClose} />
      <div className="paper-scroll">
        <article className="newspaper">
          {paper.stamp ? <div className="newspaper-stamp">{paper.stamp}</div> : null}
          <header className="newspaper-masthead">
            <div className="newspaper-name">{paper.masthead}</div>
            <div className="newspaper-meta-row">
              <span>{paper.date}</span>
              <span>{paper.edition}</span>
              <span>{paper.credit ?? '陆军部核准 · 前线单位读物'}</span>
            </div>
          </header>
          <h1 className="newspaper-headline">{paper.headline}</h1>
          <p className="newspaper-deck">{paper.deck}</p>
          <div className="newspaper-rule" />
          <div className="newspaper-grid">
            {paper.blocks.map((block, index) => (
              <PaperBlock
                key={`${paper.id}-${block.kind}-${index}`}
                block={block}
                photo={block.kind === 'photo' ? paper.photo : undefined}
              />
            ))}
          </div>
          <div className="newspaper-corner">
            {paper.footer ?? '本报前线版由前线印刷所承印。全部消息以陆军部发布为准。'}
          </div>
        </article>
      </div>
      <div className="paper-actions">
        <button type="button" className="btn btn-primary paper-close" onClick={onClose}>
          {closeLabel}
        </button>
      </div>
    </div>
  )
}
