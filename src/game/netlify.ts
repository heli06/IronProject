const NETLIFY_HOST = /(^|\.)netlify\.(app|com)$/i

function hasNetlifyBadge(): boolean {
  return Boolean(
    document.querySelector(
      '#nl-badge-frame, script[src*="/.netlify/scripts/hud"], script[data-nf-variant]',
    ),
  )
}

/**
 * Netlify 免费版会在运行时注入徽章。
 * 只在这种情况下启用底部安全区，避免影响本地、GitHub Pages 等其他部署。
 */
export function markNetlifyHost(): void {
  const root = document.documentElement

  const mark = () => {
    if (root.classList.contains('is-netlify')) return
    if (NETLIFY_HOST.test(window.location.hostname) || hasNetlifyBadge()) {
      root.classList.add('is-netlify')
    }
  }

  mark()
  if (root.classList.contains('is-netlify')) return

  const observer = new MutationObserver(mark)
  observer.observe(root, { childList: true, subtree: true })
  window.setTimeout(() => observer.disconnect(), 15000)
}
