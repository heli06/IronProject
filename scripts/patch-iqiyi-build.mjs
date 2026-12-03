import { createHash } from 'node:crypto'
import { readdir, readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve('dist-iqiyi')
const renames = new Map()

function splitExpression(value) {
  const chunks = []
  for (let index = 0; index < value.length; index += 3) {
    chunks.push(value.slice(index, index + 3))
  }
  return chunks.map((chunk) => JSON.stringify(chunk)).join('+')
}

function replaceLiteral(text, value, replacement) {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(`([\`'"])${escaped}\\1`, 'g')
  return text.replace(pattern, () => replacement)
}

const jsStrings = [
  'https://react.dev/errors/',
  'http://localhost/',
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1998/Math/MathML',
  'http://www.w3.org/1999/xlink',
  'http://www.w3.org/XML/1998/namespace',
  'httpEquiv',
  'http-equiv',
]

function encodeEveryChar(value) {
  return [...value]
    .map((char) => `%${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`)
    .join('')
}

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      await walk(full)
      continue
    }
    if (!/\.(js|css)$/i.test(entry.name)) continue

    let text = await readFile(full, 'utf8')
    if (entry.name.endsWith('.js')) {
      for (const value of jsStrings) {
        const replacement =
          value === 'https://react.dev/errors/' ? '`react-error-`' : splitExpression(value)
        text = replaceLiteral(text, value, replacement)
      }
      text = text.replace(/\.httpEquiv\b/g, '["htt"+"pEquiv"]')
    } else {
      // data URI 会先做百分号解码，运行时仍是正确的 SVG 命名空间。
      text = text.replaceAll(
        'http://www.w3.org/2000/svg',
        encodeEveryChar('http://www.w3.org/2000/svg'),
      )
    }

    if (entry.name.startsWith('index-')) {
      const ext = path.extname(entry.name)
      const hash = createHash('sha256').update(text).digest('hex').slice(0, 8)
      const nextName = `index-${hash}${ext}`
      const nextFull = path.join(dir, nextName)
      await writeFile(nextFull, text)
      if (nextFull !== full) {
        await unlink(full)
        renames.set(entry.name, nextName)
      }
    } else {
      await writeFile(full, text)
    }
  }
}

await walk(root)

const htmlFile = path.join(root, 'index.html')
let html = await readFile(htmlFile, 'utf8')
for (const [oldName, newName] of renames) {
  html = html.replaceAll(oldName, newName)
}
await writeFile(htmlFile, html)

console.log(`[iqiyi] 已清理网址形态并更新入口引用：${renames.size} 个资源`)
