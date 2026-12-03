import type { Cover } from '../data/covers'

interface CoverArtProps {
  cover: Cover
  /** Hide the title text (used for tiny swatches) */
  compact?: boolean
}

/**
 * Illustrated stand-ins for CUMID's covers, drawn in SVG so the prototype has no image weight.
 * Set `image` on a cover in data/covers.ts to show the real artwork instead.
 */
export function CoverArt({ cover, compact = false }: CoverArtProps) {
  const { bg, ink } = cover.palette

  if (cover.image) {
    return <img src={cover.image} alt="" className="h-full w-full object-cover" draggable={false} />
  }

  return (
    <div className="relative h-full w-full" style={{ background: bg, color: ink }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <Motif cover={cover} />
      </svg>
      {!compact && (
        <p
          className="absolute right-[9%] bottom-[8%] left-[9%] font-display leading-[1.05] font-semibold"
          style={{ fontSize: 'calc(var(--s, 300px) * 0.085)' }}
        >
          {cover.name}
        </p>
      )}
    </div>
  )
}

function Flower({ x, y, r, fill, centre }: { x: number; y: number; r: number; fill: string; centre: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r} rx={r * 0.62} ry={r} fill={fill} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.45} fill={centre} />
    </g>
  )
}

function Motif({ cover }: { cover: Cover }) {
  const { ink, accent } = cover.palette

  switch (cover.id) {
    case 'lavender-bloom':
      return (
        <>
          <Flower x={22} y={20} r={7} fill={accent} centre="#9B7FD0" />
          <Flower x={70} y={28} r={10} fill="#9B7FD0" centre={accent} />
          <Flower x={48} y={48} r={5} fill={accent} centre="#9B7FD0" />
          <Flower x={86} y={58} r={5} fill={accent} centre="#9B7FD0" />
          <Flower x={18} y={56} r={4} fill="#9B7FD0" centre={accent} />
          <path d="M70 38 C 68 52, 74 60, 72 70" stroke={ink} strokeWidth="0.8" fill="none" opacity="0.5" />
        </>
      )
    case 'soft-looks':
      return (
        <>
          <ellipse cx="38" cy="38" rx="3" ry="4.2" fill={ink} />
          <ellipse cx="62" cy="38" rx="3" ry="4.2" fill={ink} />
          <circle cx="39" cy="36.5" r="1" fill="#fff" />
          <circle cx="63" cy="36.5" r="1" fill="#fff" />
          <ellipse cx="30" cy="47" rx="5" ry="3" fill={accent} opacity="0.7" />
          <ellipse cx="70" cy="47" rx="5" ry="3" fill={accent} opacity="0.7" />
          <path d="M45 47 Q50 52 55 47" stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M80 14 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" fill="#fff" />
          <path d="M16 20 l1 2.6 2.6 1 -2.6 1 -1 2.6 -1 -2.6 -2.6 -1 2.6 -1z" fill="#fff" />
        </>
      )
    case 'plans-in-overdrive':
      return (
        <>
          {[14, 22, 30, 40, 48].map((y, i) => (
            <line key={y} x1={6 + i * 4} y1={y} x2={46 + i * 3} y2={y} stroke={ink} strokeWidth="1.4" strokeLinecap="round" opacity={0.35 + i * 0.12} />
          ))}
          <g transform="translate(70 32) rotate(-12)" fill={accent}>
            <path d="M-16 0 L14 -2 Q20 0 14 2 Z" />
            <path d="M-2 -1 L-10 -14 L-5 -14 L6 -1 Z" />
            <path d="M-2 1 L-10 14 L-5 14 L6 1 Z" />
            <path d="M-15 -1 L-19 -7 L-16 -7 L-11 -1 Z" />
          </g>
        </>
      )
    case 'kal-se-productive':
      return (
        <>
          {[16, 28, 40].map((y, i) => (
            <g key={y}>
              <rect x="12" y={y} width="7" height="7" rx="1.4" fill="none" stroke={ink} strokeWidth="1.2" />
              <line x1="24" y1={y + 3.5} x2={70 - i * 12} y2={y + 3.5} stroke={ink} strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
            </g>
          ))}
          <path d="M12.5 54 l3 3 6 -7" stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="25" y="57" fontSize="5.5" fill={ink} fontFamily="Caveat, cursive">make a list</text>
          <circle cx="84" cy="18" r="8" fill={accent} opacity="0.7" />
        </>
      )
    case 'boo-whatever':
      return (
        <>
          {[
            [14, 14],
            [82, 12],
            [30, 30],
            [88, 44],
            [10, 50],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" fill={ink} opacity="0.8" />
          ))}
          <path d="M40 58 V36 a12 12 0 0 1 24 0 V58 l-4 -3 -4 3 -4 -3 -4 3 -4 -3 z" fill={ink} />
          <ellipse cx="47" cy="38" rx="1.6" ry="2.3" fill="#2C2A36" />
          <ellipse cx="57" cy="38" rx="1.6" ry="2.3" fill="#2C2A36" />
          <path d="M49 45 h6" stroke="#2C2A36" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="76" cy="26" r="5" fill={accent} opacity="0.85" />
          <circle cx="78" cy="24.5" r="5" fill="#2C2A36" />
        </>
      )
    case 'desi-by-default':
      return (
        <>
          <g transform="translate(74 26)" fill="none" stroke={accent} strokeWidth="1">
            {[0, 30, 60, 90, 120, 150].map((a) => (
              <ellipse key={a} rx="4" ry="11" transform={`rotate(${a})`} />
            ))}
            <circle r="3" fill={accent} />
          </g>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2
            return <circle key={i} cx={74 + Math.cos(a) * 16} cy={26 + Math.sin(a) * 16} r="1" fill={ink} />
          })}
          <g transform="translate(26 30)">
            <path d="M-9 -12 L9 -12 L6 14 L-6 14 Z" fill={ink} opacity="0.35" />
            <path d="M-8 -4 L8 -4 L6 14 L-6 14 Z" fill="#A0521C" />
            <path d="M-9 -12 L9 -12" stroke={ink} strokeWidth="1.2" />
            <path d="M-3 -16 q2 -3 0 -6 M3 -16 q2 -3 0 -6" stroke={ink} strokeWidth="0.8" fill="none" opacity="0.7" />
          </g>
        </>
      )
  }
}
