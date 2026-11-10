import sharp from 'sharp'
import { cleanBase, grade, finish, textPng, W, H, fonts } from './lib.mjs'

async function prep(file, h) {
  let p = await sharp(file)
    .resize({ height: h, kernel: 'lanczos3' })
    .modulate({ brightness: 0.82, saturation: 0.72 })
    .linear(1.1, -6)
    .png()
    .toBuffer()
  const meta = await sharp(p).metadata()
  const w = meta.width

  const grad = Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">` +
      `<defs><linearGradient id="l" x1="0" y1="0.2" x2="1" y2="0.7">` +
      `<stop offset="0" stop-color="#5e2c0e" stop-opacity="0.9"/>` +
      `<stop offset="0.45" stop-color="#2a150a" stop-opacity="0.25"/>` +
      `<stop offset="1" stop-color="#0a1e27" stop-opacity="0.7"/>` +
      `</linearGradient></defs><rect width="100%" height="100%" fill="url(#l)"/></svg>`,
  )
  const lit = await sharp(grad).composite([{ input: p, blend: 'dest-in' }]).png().toBuffer()
  p = await sharp(p).composite([{ input: lit, blend: 'screen' }]).png().toBuffer()

  const fadeStart = Math.round(h * 0.7)
  const raw = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) {
    const a = y < fadeStart ? 1 : Math.max(0, 1 - (y - fadeStart) / (h - fadeStart))
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      raw[i] = 255
      raw[i + 1] = 255
      raw[i + 2] = 255
      raw[i + 3] = Math.round(255 * a * a)
    }
  }
  const mask = await sharp(raw, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer()
  p = await sharp(p).composite([{ input: mask, blend: 'dest-in' }]).blur(0.4).png().toBuffer()
  return { buf: p, w, h }
}

const specs = [
  { file: 'char-lucia.webp', h: 720, cx: 300, top: 150, z: 1 },
  { file: 'char-emilio.webp', h: 600, cx: 1630, top: 165, z: 1 },
  { file: 'char-alvaro.webp', h: 560, cx: 620, top: 170, z: 2 },
  { file: 'char-carlos.webp', h: 620, cx: 1300, top: 170, z: 3 },
  { file: 'char-adrian.webp', h: 760, cx: 960, top: 140, z: 4 },
]

const layers = []
for (const s of specs) {
  const { buf, w } = await prep(`cover-maker/refs/${s.file}`, s.h)
  layers.push({ input: buf, left: Math.round(s.cx - w / 2), top: s.top, z: s.z })
}
layers.sort((a, b) => a.z - b.z)

let base = await cleanBase('cover-maker/images/raw/base-crew.png')
base = await grade(base, { saturation: 0.9, brightness: 1.12, contrast: 1.05, offset: -4 })

const withCrew = await sharp(base).composite(layers.map(({ z, ...rest }) => rest)).png().toBuffer()

const names = [
  ['露西亚·费尔南德斯', '军需处', '01'],
  ['阿尔瓦罗·德·拉·塞尔纳', '炮长', '02'],
  ['阿德里安·维拉', '标绘手', '03'],
  ['卡洛斯·鲁伊斯', '装填手', '04'],
  ['埃米利奥', '通讯兵', '05'],
]
let nameSvg = ''
names.forEach(([name, role, num], i) => {
  const x = 112 + i * 339
  nameSvg += `<line x1="${x}" y1="944" x2="${x + 300}" y2="944" stroke="#d9cdb4" stroke-width="1" stroke-opacity="0.2"/>`
  nameSvg += `<text x="${x}" y="984" font-family="${fonts.FONT_SERIF}" font-weight="600" font-size="20" fill="#e2d6bd" opacity="0.9">${name}</text>`
  nameSvg += `<text x="${x}" y="1010" font-family="${fonts.FONT_SANS}" font-size="15" letter-spacing="1.5" fill="#d9cdb4" opacity="0.55">${role}</text>`
  nameSvg += `<text x="${x + 300}" y="984" text-anchor="end" font-family="${fonts.FONT_MONO}" font-size="13" fill="#d9cdb4" opacity="0.35">${num}</text>`
})

const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="top" x1="0" y1="0" x2="0.5" y2="1">
      <stop offset="0" stop-color="#090807" stop-opacity="0.8"/>
      <stop offset="60%" stop-color="#090807" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#090807" stop-opacity="0"/>
      <stop offset="0.65" stop-color="#090807" stop-opacity="0.72"/>
      <stop offset="1" stop-color="#090807" stop-opacity="0.96"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="420" fill="url(#top)"/>
  <rect y="700" width="${W}" height="380" fill="url(#bottom)"/>
  <rect x="72" y="120" width="2" height="840" fill="#9c3b2e" opacity="0.55"/>

  <text x="1808" y="104" text-anchor="end" font-family="${fonts.FONT_MONO}" font-size="18" letter-spacing="3.4" fill="#d9cdb4" opacity="0.45">IRON NEST / 04</text>

  <text x="106" y="159" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="92" letter-spacing="5" fill="#000" opacity="0.5">铁巢炮组</text>
  <text x="104" y="156" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="92" letter-spacing="5" fill="#e8dcc2">铁巢炮组</text>

  ${nameSvg}
</svg>`

const overlay = await textPng(svg)
const final = await sharp(withCrew).composite([{ input: overlay }]).png().toBuffer()
await finish(final, 'cover-maker/images/04-crew.png', { grain: 7, vignette: 0.5 })
console.log('crew done')
