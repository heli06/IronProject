import sharp from 'sharp'

export const W = 1920
export const H = 1080

const FONT_SERIF = 'Noto Serif SC'
const FONT_SANS = 'Noto Sans SC'
const FONT_MONO = 'Consolas'
const FONT_TECH = 'Bahnschrift'
const FONT_SERIF_EN = 'Georgia'

export async function cleanBase(file) {
  const meta = await sharp(file).metadata()
  const bw = 196
  const bh = 88
  const left = meta.width - bw
  const top = meta.height - bh
  const clone = await sharp(file)
    .extract({ left, top: Math.max(0, top - 96), width: bw, height: bh })
    .blur(3)
    .toBuffer()
  const feather = 12
  const maskRaw = Buffer.alloc(bw * bh * 4)
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const d = Math.min(x, y)
      const a = Math.max(0, Math.min(1, d / feather))
      const i = (y * bw + x) * 4
      maskRaw[i] = 255
      maskRaw[i + 1] = 255
      maskRaw[i + 2] = 255
      maskRaw[i + 3] = Math.round(a * 255)
    }
  }
  const mask = await sharp(maskRaw, { raw: { width: bw, height: bh, channels: 4 } }).png().toBuffer()
  const patch = await sharp(clone).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
  const patched = await sharp(file)
    .composite([{ input: patch, left, top }])
    .png()
    .toBuffer()
  return sharp(patched)
    .resize(W, H, { fit: 'cover', kernel: 'lanczos3' })
    .png()
    .toBuffer()
}

export async function grade(buffer, { saturation = 0.86, brightness = 1.02, contrast = 1.06, offset = -6 } = {}) {
  return sharp(buffer)
    .modulate({ saturation, brightness })
    .linear(contrast, offset)
    .png()
    .toBuffer()
}

export function grainBuffer(w = W, h = H, amount = 9) {
  const buf = Buffer.alloc(w * h * 3)
  for (let i = 0; i < w * h; i++) {
    const v = 128 + (Math.random() - 0.5) * amount * 2
    buf[i * 3] = v
    buf[i * 3 + 1] = v
    buf[i * 3 + 2] = v
  }
  return sharp(buf, { raw: { width: w, height: h, channels: 3 } }).png().toBuffer()
}

export async function finish(buffer, outFile, { grain = 7, vignette = 0.5 } = {}) {
  const g = await grainBuffer(W, H, grain)
  const vig = Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">` +
      `<defs><radialGradient id="v" cx="50%" cy="47%" r="72%">` +
      `<stop offset="52%" stop-color="#000" stop-opacity="0"/>` +
      `<stop offset="100%" stop-color="#000" stop-opacity="${vignette}"/>` +
      `</radialGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#v)"/></svg>`,
  )
  const out = await sharp(buffer)
    .composite([
      { input: g, blend: 'overlay' },
      { input: vig, blend: 'over' },
    ])
    .png()
    .toBuffer()
  await sharp(out).toFile(outFile.replace(/\.\w+$/, '.png'))
  await sharp(out).webp({ quality: 92 }).toFile(outFile.replace(/\.\w+$/, '.webp'))
}

export async function textPng(svg) {
  return sharp(Buffer.from(svg)).png().toBuffer()
}

export function shadowText(text, x, y, size, color, { family = FONT_SERIF, weight = 900, spacing = 0, shadow = 0.55 } = {}) {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return (
    `<text x="${x + 2}" y="${y + 3}" font-family="${family}" font-weight="${weight}" font-size="${size}" letter-spacing="${spacing}" fill="#000" opacity="${shadow}">${esc(text)}</text>` +
    `<text x="${x}" y="${y}" font-family="${family}" font-weight="${weight}" font-size="${size}" letter-spacing="${spacing}" fill="${color}">${esc(text)}</text>`
  )
}

export const fonts = { FONT_SERIF, FONT_SANS, FONT_MONO, FONT_TECH, FONT_SERIF_EN }
