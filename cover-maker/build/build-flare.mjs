import sharp from 'sharp'
import { cleanBase, grade, finish, textPng, W, H, fonts } from './lib.mjs'

let base = await cleanBase('cover-maker/images/raw/base-flare.png')
base = await grade(base, { saturation: 0.82, brightness: 1.02, contrast: 1.1, offset: -8 })

const glow = await sharp(
  Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">` +
      `<defs><radialGradient id="g" cx="50%" cy="50%" r="50%">` +
      `<stop offset="0" stop-color="#dff1ff" stop-opacity="0.55"/>` +
      `<stop offset="22%" stop-color="#a9d4ee" stop-opacity="0.22"/>` +
      `<stop offset="100%" stop-color="#7fb6d8" stop-opacity="0"/>` +
      `</radialGradient></defs>` +
      `<ellipse cx="833" cy="180" rx="430" ry="430" fill="url(#g)"/></svg>`,
  ),
)
  .png()
  .toBuffer()

base = await sharp(base).composite([{ input: glow, blend: 'screen' }]).png().toBuffer()

const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="scrim" cx="12%" cy="92%" r="80%">
      <stop offset="0" stop-color="#090807" stop-opacity="0.95"/>
      <stop offset="52%" stop-color="#090807" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#090807" stop-opacity="0"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0.75"/>
    </linearGradient>
  </defs>
  <rect y="700" width="${W}" height="380" fill="url(#bottom)"/>
  <rect width="${W}" height="${H}" fill="url(#scrim)"/>
  <rect x="72" y="120" width="2" height="840" fill="#9c3b2e" opacity="0.55"/>

  <text x="112" y="104" font-family="${fonts.FONT_MONO}" font-size="18" letter-spacing="3.4" fill="#d9cdb4" opacity="0.45">IRON NEST / 05</text>

  <text x="112" y="744" font-family="${fonts.FONT_MONO}" font-size="22" letter-spacing="3.5" fill="#d9cdb4" opacity="0.65">圣安东 · 22:00 · 照明弹 STAR</text>

  <text x="106" y="887" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="130" letter-spacing="5" fill="#000" opacity="0.5">礼花已升空。</text>
  <text x="104" y="884" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="130" letter-spacing="5" fill="#ece1c8">礼花已升空。</text>

  <text x="112" y="936" font-family="${fonts.FONT_SERIF_EN}" font-size="22" letter-spacing="6.6" fill="#cdbfa4" opacity="0.7">FIREWORKS OVER ST. ANTON</text>

  <text x="1808" y="990" text-anchor="end" font-family="${fonts.FONT_SANS}" font-size="18" letter-spacing="3.6" fill="#d9cdb4" opacity="0.45">第 1 章 · 圣安东</text>
</svg>`

const overlay = await textPng(svg)
const final = await sharp(base).composite([{ input: overlay }]).png().toBuffer()
await finish(final, 'cover-maker/images/05-flare.png', { grain: 7, vignette: 0.5 })
console.log('flare done')
