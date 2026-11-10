import sharp from 'sharp'
import { cleanBase, grade, finish, textPng, W, H, fonts } from './lib.mjs'

const baseFile = 'cover-maker/images/raw/base-cover.png'
const personFile = 'cover-maker/refs/char-adrian.webp'

let base = await cleanBase(baseFile)
base = await grade(base, { saturation: 0.84, brightness: 1.04, contrast: 1.07, offset: -9 })

// 阿德里安：站在标绘桌后，腰部正好被桌沿裁掉
const PH = 340
const PW = Math.round((768 / 976) * PH)
const PX = 1200
const PY = 180

let person = await sharp(personFile)
  .resize({ height: PH, kernel: 'lanczos3' })
  .modulate({ brightness: 0.66, saturation: 0.68 })
  .linear(1.16, -8)
  .png()
  .toBuffer()

if (process.env.SILHOUETTE === '1') {
  const fill = await sharp({
    create: { width: PW, height: PH, channels: 4, background: { r: 9, g: 8, b: 7, alpha: 0.94 } },
  })
    .png()
    .toBuffer()
  person = await sharp(fill).composite([{ input: person, blend: 'dest-in' }]).png().toBuffer()
}

const warm = Buffer.from(
  `<svg width="${PW}" height="${PH}" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><linearGradient id="l" x1="0" y1="0.15" x2="1" y2="0.7">` +
    `<stop offset="0" stop-color="#7a3a12" stop-opacity="0.95"/>` +
    `<stop offset="0.4" stop-color="#3a1c0c" stop-opacity="0.35"/>` +
    `<stop offset="1" stop-color="#0d2833" stop-opacity="0.7"/>` +
    `</linearGradient></defs><rect width="100%" height="100%" fill="url(#l)"/></svg>`,
)
const lit = await sharp(warm).composite([{ input: person, blend: 'dest-in' }]).png().toBuffer()
person = await sharp(person).composite([{ input: lit, blend: 'screen' }]).png().toBuffer()

person = await sharp(person).blur(0.4).png().toBuffer()

const cast = await sharp(
  Buffer.from(
    `<svg width="460" height="120" xmlns="http://www.w3.org/2000/svg">` +
      `<defs><radialGradient id="c" cx="50%" cy="50%" r="50%">` +
      `<stop offset="0" stop-color="#000" stop-opacity="0.55"/>` +
      `<stop offset="55%" stop-color="#000" stop-opacity="0.28"/>` +
      `<stop offset="100%" stop-color="#000" stop-opacity="0"/>` +
      `</radialGradient></defs><ellipse cx="230" cy="60" rx="230" ry="60" fill="url(#c)"/></svg>`,
  ),
)
  .png()
  .toBuffer()

const black = await sharp({
  create: { width: PW, height: PH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0.6 } },
})
  .png()
  .toBuffer()
const silhouette = await sharp(black).composite([{ input: person, blend: 'dest-in' }]).blur(16).png().toBuffer()

const contact = await sharp(
  Buffer.from(
    `<svg width="380" height="70" xmlns="http://www.w3.org/2000/svg">` +
      `<defs><radialGradient id="s" cx="50%" cy="50%" r="50%">` +
      `<stop offset="0" stop-color="#000" stop-opacity="0.72"/>` +
      `<stop offset="60%" stop-color="#000" stop-opacity="0.32"/>` +
      `<stop offset="100%" stop-color="#000" stop-opacity="0"/>` +
      `</radialGradient></defs><ellipse cx="190" cy="35" rx="190" ry="35" fill="url(#s)"/></svg>`,
  ),
)
  .png()
  .toBuffer()

const skipPerson = process.env.NOPERSON === '1'
const withPerson = skipPerson
  ? base
  : await sharp(base)
      .composite([
        { input: contact, left: PX - 40, top: 500 },
        { input: person, left: PX, top: PY },
      ])
      .png()
      .toBuffer()

const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="scrim" cx="14%" cy="90%" r="82%">
      <stop offset="0" stop-color="#090807" stop-opacity="0.94"/>
      <stop offset="52%" stop-color="#090807" stop-opacity="0.58"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="top" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#090807" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#scrim)"/>
  <rect width="${W}" height="220" fill="url(#top)"/>
  <rect x="72" y="120" width="2" height="840" fill="#9c3b2e" opacity="0.55"/>

  <text x="112" y="104" font-family="${fonts.FONT_MONO}" font-size="18" letter-spacing="3.4" fill="#d9cdb4" opacity="0.45">IRON NEST / 01</text>

  <text x="112" y="672" font-family="${fonts.FONT_SANS}" font-weight="300" font-size="24" letter-spacing="7.2" fill="#d9cdb4" opacity="0.66">王历四十七年 · 北陆边境</text>

  <text x="106" y="859" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="168" letter-spacing="10" fill="#000" opacity="0.5">炮塔之下</text>
  <text x="104" y="856" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="168" letter-spacing="10" fill="#e8dcc2">炮塔之下</text>

  <rect x="112" y="892" width="96" height="3" fill="#9c3b2e"/>

  <text x="112" y="936" font-family="${fonts.FONT_SERIF_EN}" font-size="26" letter-spacing="8.8" fill="#cdbfa4" opacity="0.76">BENEATH THE TURRET</text>

  <text x="112" y="990" font-family="${fonts.FONT_SERIF}" font-size="30" fill="#c9bda4" opacity="0.92">你读出的编号，就是炮弹要去的地方。</text>

  <text x="1808" y="990" text-anchor="end" font-family="${fonts.FONT_SANS}" font-size="20" letter-spacing="4.4" fill="#d9cdb4" opacity="0.5">序章 · 校射</text>
</svg>`

const overlay = await textPng(svg)
const final = await sharp(withPerson).composite([{ input: overlay, blend: 'over' }]).png().toBuffer()
const outName =
  process.env.SILHOUETTE === '1'
    ? 'cover-maker/images/01-cover-sil.png'
    : skipPerson
      ? 'cover-maker/images/01-cover-noperson.png'
      : 'cover-maker/images/01-cover.png'
await finish(final, outName, { grain: 7, vignette: 0.55 })
console.log('cover done', PW, PH)
