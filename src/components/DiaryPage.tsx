import { strokePath, type Stroke } from '../lib/doodle'

interface DiaryPageProps {
  ownerName: string
  strokes: readonly Stroke[]
}

/**
 * The diary's first page. Sized with container units, so it looks identical on the
 * 3D diary and in the doodle pad, whatever size each one is.
 */
export function DiaryPage({ ownerName, strokes }: DiaryPageProps) {
  const name = ownerName.trim()

  return (
    <div className="paper">
      <div className="paper-inner">
        <div className="paper-text">
          {name ? (
            <>
              <p className="opacity-60">this diary belongs to</p>
              <p className="paper-name">{name} ✿</p>
            </>
          ) : (
            <>
              <p>kal se pakka:</p>
              <p>1. drink water</p>
              <p>2. finish that thing</p>
              <p>3. buy another diary ✿</p>
            </>
          )}
        </div>
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {strokes.map((s, i) => (
            <path
              key={i}
              d={strokePath(s.points)}
              stroke={s.color}
              strokeWidth={s.size}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </div>
    </div>
  )
}
