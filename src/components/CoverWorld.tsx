import type { CSSProperties, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { COVERS, type CoverId } from '../data/covers'

/**
 * A soft animated backdrop that matches the cover being previewed:
 * falling petals, rising hearts, jet trails, ticked-off to-dos, a passing ghost, chai steam.
 * Purely decorative (aria-hidden), and the particles are removed for reduced motion.
 */

type Anim = 'world-fall' | 'world-rise' | 'world-streak' | 'world-twinkle'

interface Particle {
  anim: Anim
  x: number
  y: number
  size: number
  dur: number
  delay: number
  drift: number
  spin: number
  opacity: number
  wide: boolean
  shape: ReactNode
}

interface ScatterOptions {
  size: [number, number]
  dur: [number, number]
  opacity: number
  shapes: ReactNode[]
  drift?: number
  spin?: number
  y?: [number, number]
  wide?: boolean
}

/** Small seeded random generator so every visit gets the same, hand-placed-looking layout. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function scatter(seed: number, count: number, anim: Anim, o: ScatterOptions): Particle[] {
  const r = seeded(seed)
  const between = ([a, b]: [number, number]) => a + (b - a) * r()
  return Array.from({ length: count }, (_, i) => {
    const dur = between(o.dur)
    return {
      anim,
      x: between([0, 100]),
      y: between(o.y ?? [0, 100]),
      size: between(o.size),
      dur,
      delay: -between([0, dur]),
      drift: (r() * 2 - 1) * (o.drift ?? 0),
      spin: (r() * 2 - 1) * (o.spin ?? 0),
      opacity: o.opacity * between([0.6, 1]),
      wide: o.wide ?? false,
      shape: o.shapes[i % o.shapes.length],
    }
  })
}

// ---- shapes (24×24 viewBox) ----
const petal = (fill: string) => <ellipse cx="12" cy="12" rx="5.5" ry="10" fill={fill} />
const flower = (fill: string, centre: string) => (
  <g>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx="12" cy="6.5" rx="3.4" ry="5.5" fill={fill} transform={`rotate(${a} 12 12)`} />
    ))}
    <circle cx="12" cy="12" r="2.6" fill={centre} />
  </g>
)
const heart = (fill: string) => (
  <path d="M12 21s-8-4.9-9.7-9.6C1 8 3.2 4 7.1 4c2.1 0 3.7 1.2 4.9 2.8C13.2 5.2 14.8 4 16.9 4 20.8 4 23 8 21.7 11.4 20 16.1 12 21 12 21z" fill={fill} />
)
const sparkle = (fill: string) => <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill={fill} />
const tick = (stroke: string) => (
  <path d="M4 12.5l5 5L20 6" stroke={stroke} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
)
const note = (fill: string) => <rect x="3" y="3" width="18" height="18" rx="2" fill={fill} transform="rotate(8 12 12)" />
const line = (fill: string) => <rect x="0" y="0" width="24" height="2" rx="1" fill={fill} />
const steam = (stroke: string) => (
  <path d="M12 23c-4-4 4-7 0-11s4-7 0-11" stroke={stroke} strokeWidth="2.2" fill="none" strokeLinecap="round" />
)
const plane = (
  <g fill="#1F2C4F">
    <path d="M1 12 L20 11 Q24 12 20 13 Z" />
    <path d="M10 11.5 L6 3 L9 3 L15 11.5 Z" />
    <path d="M10 12.5 L6 21 L9 21 L15 12.5 Z" />
    <path d="M2 11.6 L0 8 L2 8 L5 11.6 Z" />
  </g>
)
const ghost = (
  <g>
    <path d="M5 22V10a7 7 0 0 1 14 0v12l-2.3-1.8-2.4 1.8-2.3-1.8-2.3 1.8-2.4-1.8z" fill="#fff" stroke="#2C2A36" strokeWidth="1" />
    <ellipse cx="9.8" cy="11" rx="1" ry="1.5" fill="#2C2A36" />
    <ellipse cx="14.2" cy="11" rx="1" ry="1.5" fill="#2C2A36" />
  </g>
)

const WORLDS: Record<CoverId, { tint: [string, string]; particles: Particle[] }> = {
  'lavender-bloom': {
    tint: ['#e3d6f6', '#efe6fb'],
    particles: scatter(1, 16, 'world-fall', {
      size: [12, 22],
      dur: [14, 24],
      opacity: 0.6,
      drift: 140,
      spin: 540,
      shapes: [petal('#b69ad9'), petal('#d6c6ef'), flower('#c7b3e6', '#9b7fd0')],
    }),
  },
  'soft-looks': {
    tint: ['#fbd9e1', '#fde7d9'],
    particles: scatter(2, 14, 'world-rise', {
      size: [12, 22],
      dur: [12, 20],
      opacity: 0.6,
      drift: 80,
      spin: 40,
      shapes: [heart('#ff8fa8'), sparkle('#f2a7ba'), heart('#f6b3c3')],
    }),
  },
  'plans-in-overdrive': {
    tint: ['#dbe2f3', '#f7e9c0'],
    particles: [
      ...scatter(3, 10, 'world-streak', { size: [10, 22], dur: [4, 8], opacity: 0.45, wide: true, shapes: [line('#f5b72b'), line('#1F2C4F')] }),
      ...scatter(33, 1, 'world-streak', { size: [40, 40], dur: [11, 11], opacity: 0.55, y: [10, 16], shapes: [plane] }),
    ],
  },
  'kal-se-productive': {
    tint: ['#fbe6a6', '#fdf0cc'],
    particles: scatter(4, 12, 'world-rise', {
      size: [14, 22],
      dur: [16, 26],
      opacity: 0.5,
      drift: 60,
      spin: 120,
      shapes: [tick('#8a6a1a'), note('#f4c54e'), tick('#6a4fa6')],
    }),
  },
  'boo-whatever': {
    tint: ['#ddd6ea', '#e6e1ee'],
    particles: [
      ...scatter(5, 26, 'world-twinkle', { size: [6, 12], dur: [2, 5], opacity: 0.8, shapes: [sparkle('#8f7cc0'), sparkle('#b9a3e3')] }),
      ...scatter(55, 1, 'world-streak', { size: [46, 46], dur: [30, 30], opacity: 0.9, y: [14, 20], shapes: [ghost] }),
    ],
  },
  'desi-by-default': {
    tint: ['#f8d2bf', '#fbe3b5'],
    particles: [
      ...scatter(6, 8, 'world-rise', { size: [18, 30], dur: [10, 16], opacity: 0.35, drift: 40, shapes: [steam('#c96a3f')] }),
      ...scatter(66, 10, 'world-fall', { size: [12, 18], dur: [16, 26], opacity: 0.6, drift: 120, spin: 360, shapes: [flower('#f2a33a', '#d8643a')] }),
    ],
  },
}

function tint([a, b]: [string, string]) {
  return `radial-gradient(70rem 40rem at 85% -10%, ${a} 0%, transparent 65%), radial-gradient(50rem 32rem at -10% 110%, ${b} 0%, transparent 60%)`
}

export function CoverWorld({ coverId }: { coverId: CoverId }) {
  return createPortal(
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {COVERS.map((c) => (
        <div
          key={c.id}
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: c.id === coverId ? 1 : 0, background: tint(WORLDS[c.id].tint) }}
        />
      ))}
      <div key={coverId} className="world-particles absolute inset-0">
        {WORLDS[coverId].particles.map((p, i) => (
          <ParticleView key={i} p={p} />
        ))}
      </div>
    </div>,
    document.body,
  )
}

function ParticleView({ p }: { p: Particle }) {
  const positioned = p.anim === 'world-streak' || p.anim === 'world-twinkle'
  const style = {
    left: p.anim === 'world-streak' ? 0 : `${p.x}%`,
    top: positioned ? `${p.y}%` : 0,
    width: p.wide ? p.size * 10 : p.size,
    height: p.wide ? 3 : p.size,
    '--o': p.opacity,
    '--drift': `${p.drift}px`,
    '--spin': `${p.spin}deg`,
    animationName: p.anim,
    animationDuration: `${p.dur}s`,
    animationDelay: `${p.delay}s`,
    ...(p.anim === 'world-twinkle' && { animationTimingFunction: 'ease-in-out', animationDirection: 'alternate' }),
  } as CSSProperties

  return (
    <span className="world-p" style={style}>
      <svg viewBox={p.wide ? '0 0 24 2' : '0 0 24 24'} preserveAspectRatio={p.wide ? 'none' : undefined} className="block h-full w-full">
        {p.shape}
      </svg>
    </span>
  )
}
