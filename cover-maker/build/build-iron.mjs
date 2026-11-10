import sharp from 'sharp'
import { finish, textPng, W, H, fonts } from './lib.mjs'

let base = await sharp('cover-maker/refs/bg-iron-nest.webp')
  .resize(W, H, { fit: 'cover', kernel: 'lanczos3' })
  .modulate({ saturation: 1.04, brightness: 1.03 })
  .linear(1.06, -7)
  .sharpen({ sigma: 0.7 })
  .png()
  .toBuffer()

const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="top" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#090807" stop-opacity="0.78"/>
      <stop offset="55%" stop-color="#090807" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="br" cx="88%" cy="90%" r="55%">
      <stop offset="0" stop-color="#090807" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="620" fill="url(#top)"/>
  <rect width="${W}" height="${H}" fill="url(#br)"/>
  <rect x="72" y="120" width="2" height="840" fill="#9c3b2e" opacity="0.55"/>

  <text x="112" y="104" font-family="${fonts.FONT_MONO}" font-size="18" letter-spacing="3.4" fill="#d9cdb4" opacity="0.45">IRON NEST / 02</text>

  <text x="112" y="160" font-family="${fonts.FONT_SANS}" font-weight="300" font-size="24" letter-spacing="5.3" fill="#d9cdb4" opacity="0.7">铁巢 · 移动重炮平台</text>

  <text x="106" y="303" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="132" letter-spacing="7" fill="#000" opacity="0.5">王庭之盾</text>
  <text x="104" y="300" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="132" letter-spacing="7" fill="#e8dcc2">王庭之盾</text>

  <rect x="112" y="330" width="88" height="3" fill="#9c3b2e"/>

  <text x="112" y="374" font-family="${fonts.FONT_SERIF_EN}" font-size="24" letter-spacing="8.4" fill="#cdbfa4" opacity="0.72">THE SHIELD OF THE CROWN</text>

  <text x="1808" y="160" text-anchor="end" font-family="${fonts.FONT_SANS}" font-size="20" letter-spacing="2" fill="#d9cdb4" opacity="0.55">北陆边境 / 王历四十七年秋</text>

  <text x="1808" y="980" text-anchor="end" font-family="${fonts.FONT_SERIF}" font-size="32" fill="#d9cdb4" opacity="0.88">它走过的地方，地图要重画。</text>
</svg>`

const overlay = await textPng(svg)
const final = await sharp(base).composite([{ input: overlay }]).png().toBuffer()
await finish(final, 'cover-maker/images/02-iron-nest.png', { grain: 7, vignette: 0.5 })
console.log('iron done')
