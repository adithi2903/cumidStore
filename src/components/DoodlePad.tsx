import { useRef, useState, type PointerEvent } from 'react'
import { PEN_COLOURS, type Point, type Stroke } from '../lib/doodle'
import { DiaryPage } from './DiaryPage'

const BRUSH = 1.4
const MIN_STEP = 0.5
const MAX_STROKES = 200

interface DoodlePadProps {
  ownerName: string
  strokes: Stroke[]
  onChange: (strokes: Stroke[]) => void
}

export function DoodlePad({ ownerName, strokes, onChange }: DoodlePadProps) {
  const [colour, setColour] = useState<string>(PEN_COLOURS[0].value)
  const [live, setLive] = useState<Stroke | null>(null)
  const liveRef = useRef<Stroke | null>(null)

  function toPoint(e: PointerEvent<HTMLDivElement>): Point {
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10]
  }

  function handleDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const stroke: Stroke = { color: colour, size: BRUSH, points: [toPoint(e)] }
    liveRef.current = stroke
    setLive(stroke)
  }

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    const stroke = liveRef.current
    if (!stroke) return
    const p = toPoint(e)
    const last = stroke.points[stroke.points.length - 1]
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < MIN_STEP) return
    const next = { ...stroke, points: [...stroke.points, p] }
    liveRef.current = next
    setLive(next)
  }

  function handleUp() {
    const stroke = liveRef.current
    liveRef.current = null
    setLive(null)
    if (stroke && strokes.length < MAX_STROKES) onChange([...strokes, stroke])
  }

  const smallButton =
    'rounded-full border border-ink/15 bg-paper px-3.5 py-2 text-sm font-medium transition hover:border-lavender-deep/50 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div>
      <div className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-md shadow-md ring-1 ring-ink/10">
        <DiaryPage ownerName={ownerName} strokes={live ? [...strokes, live] : strokes} />
        <div
          role="img"
          aria-label={`Doodle pad showing your first page${strokes.length ? ` with ${strokes.length} pen strokes` : ''}`}
          className="absolute inset-0 cursor-crosshair touch-none"
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
        />
      </div>

      <div className="mx-auto mt-3 flex max-w-[300px] flex-wrap items-center justify-between gap-2">
        <fieldset className="flex items-center gap-1">
          <legend className="sr-only">Pen colour</legend>
          {PEN_COLOURS.map((c) => (
            <label key={c.value} className="cursor-pointer p-1" title={c.name}>
              <input
                type="radio"
                name="pen-colour"
                value={c.value}
                checked={colour === c.value}
                onChange={() => setColour(c.value)}
                className="peer sr-only"
              />
              <span
                className="block size-7 rounded-full ring-2 ring-transparent ring-offset-2 ring-offset-paper transition peer-checked:ring-ink/50 peer-focus-visible:ring-lavender-deep"
                style={{ background: c.value }}
              />
              <span className="sr-only">{c.name}</span>
            </label>
          ))}
        </fieldset>
        <div className="flex gap-2">
          <button type="button" className={smallButton} disabled={!strokes.length} onClick={() => onChange(strokes.slice(0, -1))}>
            Undo
          </button>
          <button type="button" className={smallButton} disabled={!strokes.length} onClick={() => onChange([])}>
            Clear
          </button>
        </div>
      </div>
    </div>
  )
}
