import sharp from 'sharp'
import { cleanBase, grade, finish, textPng, W, H, fonts } from './lib.mjs'

const quad = {
  tl: { x: 420, y: 150 },
  tr: { x: 1450, y: 175 },
  br: { x: 1600, y: 735 },
  bl: { x: 450, y: 755 },
}

function squareToQuad(q) {
  const { tl: p0, tr: p1, br: p2, bl: p3 } = q
  const dx1 = p1.x - p2.x
  const dx2 = p3.x - p2.x
  const dx3 = p0.x - p1.x + p2.x - p3.x
  const dy1 = p1.y - p2.y
  const dy2 = p3.y - p2.y
  const dy3 = p0.y - p1.y + p2.y - p3.y
  let g = 0
  let h = 0
  if (dx3 !== 0 || dy3 !== 0) {
    const den = dx1 * dy2 - dx2 * dy1
    g = (dx3 * dy2 - dx2 * dy3) / den
    h = (dx1 * dy3 - dx3 * dy1) / den
  }
  const a = p1.x - p0.x + g * p1.x
  const b = p3.x - p0.x + h * p3.x
  const c = p0.x
  const d = p1.y - p0.y + g * p1.y
  const e = p3.y - p0.y + h * p3.y
  const f = p0.y
  return (u, v) => {
    const den = g * u + h * v + 1
    return { x: (a * u + b * v + c) / den, y: (d * u + e * v + f) / den }
  }
}

const map = squareToQuad(quad)
const pt = (x, y) => map(x / 960, y / 720)

let grid = ''
const ink = '#2b2014'
for (let c = 0; c <= 8; c++) {
  const a = pt(c * 120, 0)
  const b = pt(c * 120, 720)
  grid += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${ink}" stroke-width="2" stroke-opacity="${c === 0 || c === 8 ? 0.82 : 0.62}"/>`
}
for (let r = 0; r <= 6; r++) {
  const a = pt(0, r * 120)
  const b = pt(960, r * 120)
  grid += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${ink}" stroke-width="2" stroke-opacity="${r === 0 || r === 6 ? 0.82 : 0.62}"/>`
}

// 列标 A-H
const colAngle = (Math.atan2(quad.tr.y - quad.tl.y, quad.tr.x - quad.tl.x) * 180) / Math.PI
for (let c = 0; c < 8; c++) {
  const p = pt(c * 120 + 60, 0)
  const label = String.fromCharCode(65 + c)
  grid += `<text x="${p.x.toFixed(1)}" y="${(p.y + 34).toFixed(1)}" transform="rotate(${colAngle.toFixed(2)} ${p.x.toFixed(1)} ${(p.y + 34).toFixed(1)})" text-anchor="middle" font-family="${fonts.FONT_MONO}" font-size="24" fill="none" stroke="#e0d0ae" stroke-width="5" stroke-opacity="0.55">${label}</text>`
  grid += `<text x="${p.x.toFixed(1)}" y="${(p.y + 34).toFixed(1)}" transform="rotate(${colAngle.toFixed(2)} ${p.x.toFixed(1)} ${(p.y + 34).toFixed(1)})" text-anchor="middle" font-family="${fonts.FONT_MONO}" font-size="24" fill="${ink}" opacity="0.85">${label}</text>`
}
// 行标 1-6
for (let r = 0; r < 6; r++) {
  const p = pt(0, r * 120 + 60)
  grid += `<text x="${(p.x + 12).toFixed(1)}" y="${(p.y + 8).toFixed(1)}" font-family="${fonts.FONT_MONO}" font-size="24" fill="none" stroke="#e0d0ae" stroke-width="5" stroke-opacity="0.55">${r + 1}</text>`
  grid += `<text x="${(p.x + 12).toFixed(1)}" y="${(p.y + 8).toFixed(1)}" font-family="${fonts.FONT_MONO}" font-size="24" fill="${ink}" opacity="0.85">${r + 1}</text>`
}

// A 哨与 B 哨
const postA = pt(110, 620)
const postB = pt(850, 620)
grid += `<circle cx="${postA.x.toFixed(1)}" cy="${postA.y.toFixed(1)}" r="9" fill="#9c3b2e"/>`
grid += `<circle cx="${postA.x.toFixed(1)}" cy="${postA.y.toFixed(1)}" r="17" fill="none" stroke="#9c3b2e" stroke-width="2" stroke-opacity="0.6"/>`
grid += `<text x="${(postA.x + 24).toFixed(1)}" y="${(postA.y - 14).toFixed(1)}" font-family="${fonts.FONT_MONO}" font-size="26" fill="none" stroke="#d6c3a0" stroke-width="5" stroke-opacity="0.55" stroke-linejoin="round">A 哨</text>`
grid += `<text x="${(postA.x + 24).toFixed(1)}" y="${(postA.y - 14).toFixed(1)}" font-family="${fonts.FONT_MONO}" font-size="26" fill="#9c3b2e" opacity="1">A 哨</text>`
grid += `<circle cx="${postB.x.toFixed(1)}" cy="${postB.y.toFixed(1)}" r="6" fill="${ink}" opacity="0.45"/>`
grid += `<text x="${(postB.x - 14).toFixed(1)}" y="${(postB.y + 7).toFixed(1)}" text-anchor="end" font-family="${fonts.FONT_MONO}" font-size="20" fill="${ink}" opacity="0.45">B 哨</text>`

// 方位线 044°
const deg = 44
const dir = { x: Math.sin((deg * Math.PI) / 180), y: -Math.cos((deg * Math.PI) / 180) }
let t = Infinity
if (dir.x > 0) t = Math.min(t, (960 - 110) / dir.x)
if (dir.x < 0) t = Math.min(t, -110 / dir.x)
if (dir.y > 0) t = Math.min(t, (720 - 620) / dir.y)
if (dir.y < 0) t = Math.min(t, -620 / dir.y)
const endMap = { x: 110 + dir.x * t, y: 620 + dir.y * t }
const lineEnd = pt(endMap.x, endMap.y)
grid += `<line x1="${postA.x.toFixed(1)}" y1="${postA.y.toFixed(1)}" x2="${lineEnd.x.toFixed(1)}" y2="${lineEnd.y.toFixed(1)}" stroke="#9c3b2e" stroke-width="2.6" stroke-opacity="0.88"/>`

// 距离圆 3.7 km（r = 444 map px）
const rKm = 444
let arc = ''
let penDown = false
for (let i = 0; i <= 144; i++) {
  const a = (i / 144) * Math.PI * 2
  const mx = 110 + Math.cos(a) * rKm
  const my = 620 + Math.sin(a) * rKm
  if (mx < 0 || mx > 960 || my < 0 || my > 720) {
    penDown = false
    continue
  }
  const p = pt(mx, my)
  arc += `${penDown ? 'L' : 'M'} ${p.x.toFixed(1)} ${p.y.toFixed(1)} `
  penDown = true
}
grid += `<path d="${arc}" fill="none" stroke="#9c3b2e" stroke-width="2.2" stroke-opacity="0.66" stroke-dasharray="10 8"/>`

// 交点 D3
const target = pt(420, 300)
grid += `<circle cx="${target.x.toFixed(1)}" cy="${target.y.toFixed(1)}" r="34" fill="none" stroke="#9c3b2e" stroke-width="3" stroke-opacity="0.95"/>`
grid += `<circle cx="${target.x.toFixed(1)}" cy="${target.y.toFixed(1)}" r="5" fill="#9c3b2e"/>`
grid += `<line x1="${(target.x + 40).toFixed(1)}" y1="${target.y.toFixed(1)}" x2="${(target.x + 92).toFixed(1)}" y2="${target.y.toFixed(1)}" stroke="#9c3b2e" stroke-width="1.6" stroke-opacity="0.8"/>`
grid += `<text x="${(target.x + 102).toFixed(1)}" y="${(target.y + 12).toFixed(1)}" font-family="${fonts.FONT_TECH}" font-size="38" fill="#9c3b2e" opacity="0.95">D3</text>`

// 指北
const north = pt(900, 90)
grid += `<path d="M ${north.x} ${north.y - 26} L ${north.x - 9} ${north.y + 8} L ${north.x} ${north.y + 1} L ${north.x + 9} ${north.y + 8} Z" fill="${ink}" opacity="0.6"/>`
grid += `<text x="${north.x}" y="${north.y - 34}" text-anchor="middle" font-family="${fonts.FONT_MONO}" font-size="21" fill="${ink}" opacity="0.6">N</text>`

let base = await cleanBase('cover-maker/images/raw/base-desk.png')
base = await grade(base, { saturation: 0.92, brightness: 1.02, contrast: 1.07, offset: -6 })

const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="left" cx="8%" cy="52%" r="58%">
      <stop offset="0" stop-color="#090807" stop-opacity="0.92"/>
      <stop offset="60%" stop-color="#090807" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#090807" stop-opacity="0"/>
      <stop offset="100%" stop-color="#090807" stop-opacity="0.92"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#left)"/>
  ${grid}
  <rect y="820" width="${W}" height="260" fill="url(#bottom)"/>
  <rect x="72" y="120" width="2" height="840" fill="#9c3b2e" opacity="0.55"/>

  <text x="112" y="104" font-family="${fonts.FONT_MONO}" font-size="18" letter-spacing="3.4" fill="#d9cdb4" opacity="0.45">IRON NEST / 03</text>

  <text x="206" y="366" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="120" letter-spacing="6" fill="#000" opacity="0.45">标</text>
  <text x="204" y="364" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="120" letter-spacing="6" fill="#e8dcc2">标</text>
  <text x="206" y="516" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="120" letter-spacing="6" fill="#000" opacity="0.45">绘</text>
  <text x="204" y="514" font-family="${fonts.FONT_SERIF}" font-weight="900" font-size="120" letter-spacing="6" fill="#e8dcc2">绘</text>

  <text x="208" y="598" font-family="${fonts.FONT_MONO}" font-size="22" letter-spacing="3" fill="#d9cdb4" opacity="0.6">OBSERVATION / A 哨</text>
  <rect x="208" y="622" width="72" height="2" fill="#9c3b2e" opacity="0.8"/>
  <text x="208" y="676" font-family="${fonts.FONT_MONO}" font-size="30" fill="#d9cdb4" opacity="0.85">044° · 3.7 KM</text>

  <text x="112" y="878" font-family="${fonts.FONT_SERIF}" font-size="26" fill="#c9bda4" opacity="0.92">两条线交会的地方，是一个方格编号。</text>

  <rect x="96" y="920" width="1728" height="90" fill="#090807" opacity="0.82"/>
  <rect x="96" y="920" width="1728" height="1" fill="#d9cdb4" opacity="0.18"/>
  <text x="128" y="976" font-family="${fonts.FONT_MONO}" font-size="24" fill="#d9cdb4" opacity="0.8">A 哨 · 方位 044°</text>
  <text x="470" y="976" font-family="${fonts.FONT_MONO}" font-size="24" fill="#d9cdb4" opacity="0.8">距离 3.7 KM</text>
  <text x="760" y="976" font-family="${fonts.FONT_MONO}" font-size="30" fill="#c25a46">方格 D3</text>
  <text x="1030" y="976" font-family="${fonts.FONT_SANS}" font-size="24" fill="#d9cdb4" opacity="0.8">弹种 HE · 高爆弹</text>
  <text x="1792" y="972" text-anchor="end" font-family="${fonts.FONT_SANS}" font-size="20" letter-spacing="2" fill="#d9cdb4" opacity="0.6">长按提交 1.1s</text>
  <rect x="1632" y="990" width="160" height="6" fill="#d9cdb4" opacity="0.16"/>
  <rect x="1632" y="990" width="96" height="6" fill="#9c3b2e"/>
</svg>`

const overlay = await textPng(svg)
const final = await sharp(base).composite([{ input: overlay }]).png().toBuffer()
await finish(final, 'cover-maker/images/03-plotting.png', { grain: 6, vignette: 0.45 })
console.log('plot done')
