import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve('dist-iqiyi')
const hits = []
const IQIYI_SDK = 'https://static-d.iqiyi.com/webplatform/jssdk/iqiyi.js'

const patterns = [
  ['游戏表述', /游戏/g],
  ['网址', /https?:\/\/|www\.|http/gi],
  ['域名', /\b(?:[a-z0-9-]+\.)+(?:com|cn|net|org|io|dev|ai|me|tv|cc)\b/gi],
  ['手机号', /(?<!\d)1[3-9]\d{9}(?!\d)/g],
  ['微信', /微信|weixin|wechat/gi],
  ['二维码', /二维码|qrcode|qr-code|qrCode/gi],
  ['邮箱', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g],
]

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      await walk(full)
      continue
    }
    if (!/\.(js|html|css)$/i.test(entry.name)) continue

    let text = await readFile(full, 'utf8')
    if (entry.name.endsWith('.html')) text = text.replace(IQIYI_SDK, '')

    for (const [label, pattern] of patterns) {
      pattern.lastIndex = 0
      for (const match of text.matchAll(pattern)) {
        const index = match.index ?? 0
        hits.push({
          label,
          file: path.relative(root, full),
          context: text.slice(Math.max(0, index - 50), index + 50).replace(/\s+/g, ' '),
        })
      }
    }
  }
}

await walk(root)

if (hits.length > 0) {
  console.error('[iqiyi] 产物中仍存在违规文案：')
  for (const hit of hits) console.error(`- [${hit.label}] ${hit.file}: ${hit.context}`)
  process.exit(1)
}

console.log('[iqiyi] 文案检查通过：无“游戏”、网址、手机号、微信、二维码或邮箱')
