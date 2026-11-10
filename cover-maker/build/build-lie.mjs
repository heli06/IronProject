import sharp from 'sharp'
import { cleanBase, grade, finish, textPng, W, H, fonts } from './lib.mjs'

let base = await cleanBase('cover-maker/images/raw/base-lie.png')
base = await grade(base, { saturation: 0.86, brightness: 1.02, contrast: 1.08, offset: -6 })

const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="left" x1="0" y1="0" x2="0.62" y2="0">
      <stop offset="0" stop-color="#090807" stop-opacity="0.88"/>
      <stop offset="55%" stop-color="#090807" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#090807" stop-opacity="0"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0.86"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#left)"/>
  <rect y="760" width="${W}" height="320" fill="url(#bottom)"/>
  <rect x="72" y="120" width="2" height="840" fill="#9c3b2e" opacity="0.55"/>

  <text x="1808" y="1048" text-anchor="end" font-family="${fonts.FONT_MONO}" font-size="18" letter-spacing="3.4" fill="#d9cdb4" opacity="0.4">IRON NEST / 06</text>

  <text x="112" y="128" font-family="${fonts.FONT_SERIF}" font-size="20" letter-spacing="3" fill="#d9cdb4" opacity="0.6">阿尔登日报 · 晚间版 第 115 期</text>

  <text x="106" y="283" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="96" letter-spacing="3" fill="#000" opacity="0.5">他们还要骗你</text>
  <text x="104" y="280" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="96" letter-spacing="3" fill="#e8dcc2">他们还要骗你</text>
  <text x="106" y="403" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="96" letter-spacing="3" fill="#000" opacity="0.5">多久？</text>
  <text x="104" y="400" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="96" letter-spacing="3" fill="#e8dcc2">多久？</text>

  <text x="112" y="452" font-family="${fonts.FONT_SANS}" font-weight="300" font-size="22" letter-spacing="2.2" fill="#d9cdb4" opacity="0.65">石桥镇 · 王历四十七年九月十二日</text>

  <g transform="translate(1584 892) rotate(-9)" opacity="0.9">
    <rect x="-144" y="-66" width="288" height="132" rx="4" fill="none" stroke="#9c3b2e" stroke-width="3"/>
    <rect x="-132" y="-54" width="264" height="108" fill="none" stroke="#9c3b2e" stroke-width="1"/>
    <text x="0" y="26" text-anchor="middle" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="68" letter-spacing="4" fill="#9c3b2e">坐标无误</text>
  </g>

  <path d="M 1450 860 C 1360 760, 1250 660, 1160 560" fill="none" stroke="#9c3b2e" stroke-width="2" stroke-opacity="0.5"/>

  <text x="112" y="992" font-family="${fonts.FONT_SANS}" font-size="18" letter-spacing="2" fill="#d9cdb4" opacity="0.72">利伯塔人民抵抗组织 · 传单</text>
  <text x="112" y="1022" font-family="${fonts.FONT_SANS}" font-size="14" letter-spacing="1.6" fill="#d9cdb4" opacity="0.46">故事、人物、地名均为虚构</text>
</svg>`

const overlay = await textPng(svg)
const final = await sharp(base).composite([{ input: overlay }]).png().toBuffer()
await finish(final, 'cover-maker/images/06-lie.png', { grain: 8, vignette: 0.5 })
console.log('lie done')
