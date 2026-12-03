import type { Cover } from '../data/covers'
import { strokePath, type Stroke } from './doodle'

/** Instagram Story size */
const W = 1080
const H = 1920
const INK = '#2a2238'
const INK_SOFT = '#5b5368'
const CREAM = '#fbf7f1'
const PAPER = '#fffdf8'
const LAVENDER_SOFT = '#ece4f8'
const LAVENDER_DEEP = '#6a4fa6'

// Page geometry, as fractions of the page size. Matches .paper-* in index.css.
const FIRST_LINE = 0.144 + 0.09
const LINE_GAP = 0.0935

interface CardOptions {
  cover: Cover
  percent: number
  ownerName: string
  strokes: readonly Stroke[]
  /** Element containing the rendered cover artwork (an <svg>), used to draw the cover */
  art: Element | null
}

/** Draws a 1080×1920 share card for the matched diary and returns it as a PNG. */
export async function makeShareCard({ cover, percent, ownerName, strokes, art }: CardOptions): Promise<Blob> {
  await Promise.all(
    ['600 100px Fraunces', 'italic 500 44px Fraunces', '500 60px Caveat', '700 36px "DM Sans"', '500 36px "DM Sans"'].map((f) =>
      document.fonts.load(f).catch(() => []),
    ),
  )
  const coverImg = await loadCoverImage(cover, art).catch(() => null)

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not supported')

  const name = ownerName.trim()

  // Background: cream with soft glows in the cover's colours
  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, W, H)
  glow(ctx, 940, 140, 680, cover.palette.bg, 0.75)
  glow(ctx, 60, 1860, 760, cover.palette.bg, 0.55)
  glow(ctx, 1060, 1320, 380, cover.palette.accent, 0.4)

  // Wordmark
  ctx.textBaseline = 'alphabetic'
  ctx.font = '700 60px Fraunces'
  const word = ctx.measureText('cumid').width
  const dot = ctx.measureText('.').width
  ctx.textAlign = 'left'
  ctx.fillStyle = INK
  ctx.fillText('cumid', W / 2 - (word + dot) / 2, 150)
  ctx.fillStyle = LAVENDER_DEEP
  ctx.fillText('.', W / 2 - (word + dot) / 2 + word, 150)

  // Headline
  ctx.textAlign = 'center'
  let y = 280
  ctx.font = '700 32px "DM Sans"'
  ctx.fillStyle = LAVENDER_DEEP
  withLetterSpacing(ctx, '6px', () => ctx.fillText(name ? `${name.toUpperCase()}’S DIARY IS` : 'MY CUMID DIARY IS', W / 2, y))

  y += 120
  ctx.font = '600 100px Fraunces'
  ctx.fillStyle = INK
  for (const line of wrap(ctx, cover.name, 940)) {
    ctx.fillText(line, W / 2, y)
    y += 108
  }

  // "94% me" pill
  ctx.font = '700 38px "DM Sans"'
  const label = `${percent}% me`
  const pillW = ctx.measureText(label).width + 64
  const pillTop = y - 46
  ctx.fillStyle = LAVENDER_SOFT
  ctx.beginPath()
  ctx.roundRect(W / 2 - pillW / 2, pillTop, pillW, 68, 34)
  ctx.fill()
  ctx.fillStyle = LAVENDER_DEEP
  ctx.fillText(label, W / 2, pillTop + 47)

  y = pillTop + 68 + 76
  ctx.font = 'italic 500 44px Fraunces'
  ctx.fillStyle = INK_SOFT
  ctx.fillText(`“${cover.tagline}”`, W / 2, y)

  // The diary: just the cover, or the cover with the personalised first page on top
  const cy = Math.min(1260, Math.max(1170, y + 360))
  if (name || strokes.length) {
    drawCover(ctx, cover, coverImg, W / 2 - 140, cy - 30, 500, -7)
    drawPage(ctx, name, strokes, W / 2 + 150, cy + 50, 480, 6)
  } else {
    drawCover(ctx, cover, coverImg, W / 2, cy, 600, -4)
  }

  // Footer call to action
  ctx.textAlign = 'center'
  ctx.font = '600 66px Fraunces'
  ctx.fillStyle = INK
  ctx.fillText('Which one are you?', W / 2, 1710)
  ctx.font = '500 36px "DM Sans"'
  ctx.fillStyle = INK_SOFT
  ctx.fillText('Take the 30-second quiz at cumid.store', W / 2, 1780)

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not create image'))), 'image/png'),
  )
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Could not load ${src.slice(0, 40)}`))
    img.src = src
  })
}

function loadCoverImage(cover: Cover, art: Element | null): Promise<HTMLImageElement | null> {
  if (cover.image) return loadImage(cover.image)
  const svg = art?.querySelector('svg')
  if (!svg) return Promise.resolve(null)
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.removeAttribute('class')
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', '1000')
  clone.setAttribute('height', '1000')
  const markup = new XMLSerializer().serializeToString(clone)
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`)
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, `${color}00`)
  ctx.globalAlpha = alpha
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  ctx.globalAlpha = 1
}

function withLetterSpacing(ctx: CanvasRenderingContext2D, spacing: string, draw: () => void) {
  const c = ctx as CanvasRenderingContext2D & { letterSpacing?: string }
  const supported = 'letterSpacing' in c
  if (supported) c.letterSpacing = spacing
  draw()
  if (supported) c.letterSpacing = '0px'
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  let current = ''
  for (const word of text.split(' ')) {
    const next = current ? `${current} ${word}` : word
    if (current && ctx.measureText(next).width > maxWidth) {
      lines.push(current)
      current = word
    } else {
      current = next
    }
  }
  if (current) lines.push(current)
  return lines
}

function shadowed(ctx: CanvasRenderingContext2D, draw: () => void) {
  ctx.save()
  ctx.shadowColor = 'rgba(42, 34, 56, 0.28)'
  ctx.shadowBlur = 60
  ctx.shadowOffsetY = 30
  draw()
  ctx.restore()
}

function drawSpiral(ctx: CanvasRenderingContext2D, s: number) {
  const rings = 14
  const ringW = s * 0.017
  const left = -s / 2 + s * 0.07
  const span = s * 0.86 - ringW
  for (let i = 0; i < rings; i++) {
    const x = left + (span * i) / (rings - 1)
    const g = ctx.createLinearGradient(x, 0, x + ringW, 0)
    g.addColorStop(0, '#8d8aa0')
    g.addColorStop(0.45, '#e9e7f2')
    g.addColorStop(1, '#8d8aa0')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.roundRect(x, -s / 2 - s * 0.035, ringW, s * 0.07, ringW / 2)
    ctx.fill()
  }
}

function drawCover(ctx: CanvasRenderingContext2D, cover: Cover, img: HTMLImageElement | null, cx: number, cy: number, s: number, angle: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((angle * Math.PI) / 180)

  // Page block peeking out underneath, for thickness
  ctx.fillStyle = '#e9e1d1'
  ctx.beginPath()
  ctx.roundRect(-s / 2 + 8, -s / 2 + 10, s, s, 12)
  ctx.fill()

  shadowed(ctx, () => {
    ctx.fillStyle = cover.palette.bg
    ctx.beginPath()
    ctx.roundRect(-s / 2, -s / 2, s, s, 12)
    ctx.fill()
  })

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(-s / 2, -s / 2, s, s, 12)
  ctx.clip()
  if (img) ctx.drawImage(img, -s / 2, -s / 2, s, s)
  if (!cover.image) {
    ctx.font = `600 ${s * 0.085}px Fraunces`
    ctx.fillStyle = cover.palette.ink
    ctx.textAlign = 'left'
    const lines = wrap(ctx, cover.name, s * 0.82)
    const lineH = s * 0.09
    lines.forEach((line, i) => ctx.fillText(line, -s / 2 + s * 0.09, s / 2 - s * 0.08 - (lines.length - 1 - i) * lineH))
  }
  ctx.restore()

  drawSpiral(ctx, s)
  ctx.restore()
}

function drawPage(ctx: CanvasRenderingContext2D, name: string, strokes: readonly Stroke[], cx: number, cy: number, s: number, angle: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((angle * Math.PI) / 180)

  shadowed(ctx, () => {
    ctx.fillStyle = PAPER
    ctx.beginPath()
    ctx.roundRect(-s / 2, -s / 2, s, s, 10)
    ctx.fill()
  })

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(-s / 2, -s / 2, s, s, 10)
  ctx.clip()

  ctx.fillStyle = '#d9d2e8'
  for (let ly = s * FIRST_LINE; ly < s * 0.97; ly += s * LINE_GAP) {
    ctx.fillRect(-s / 2, -s / 2 + ly, s, Math.max(1.5, s * 0.0035))
  }

  ctx.textAlign = 'left'
  const lines = name ? ['this diary belongs to', `${name} ✿`] : ['kal se pakka:', '1. drink water', '2. finish that thing', '3. buy another diary ✿']
  lines.forEach((text, i) => {
    const isName = Boolean(name) && i === 1
    ctx.font = `500 ${s * (isName ? 0.09 : 0.074)}px Caveat`
    ctx.fillStyle = name && i === 0 ? 'rgba(42, 34, 56, 0.5)' : 'rgba(42, 34, 56, 0.85)'
    ctx.fillText(text, -s / 2 + s * 0.09, -s / 2 + s * FIRST_LINE + i * s * LINE_GAP - s * 0.018)
  })

  ctx.translate(-s / 2, -s / 2)
  ctx.scale(s / 100, s / 100)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const stroke of strokes) {
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = stroke.size
    ctx.stroke(new Path2D(strokePath(stroke.points)))
  }
  ctx.restore()

  drawSpiral(ctx, s)
  ctx.restore()
}
