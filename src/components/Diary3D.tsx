import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { Cover } from '../data/covers'
import type { Stroke } from '../lib/doodle'
import { CoverArt } from './CoverArt'
import { DiaryPage } from './DiaryPage'

const INITIAL = { rx: 14, ry: -24 }
const RINGS = 14
const DRAG_THRESHOLD = 6

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

interface Diary3DProps {
  cover: Cover
  ownerName: string
  strokes: readonly Stroke[]
  /** Change this number to open the cover and turn the diary to face the viewer. */
  peekKey: number
}

export function Diary3D({ cover, ownerName, strokes, peekKey }: Diary3DProps) {
  const [rotation, setRotation] = useState(INITIAL)
  const [open, setOpen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; y: number; rx: number; ry: number; moved: boolean } | null>(null)
  const hintId = useId()

  // A new cover starts closed and facing front; a new peek opens it facing front.
  // (Adjusting state during render, as the React docs recommend, instead of an effect.)
  const [shown, setShown] = useState({ coverId: cover.id, peekKey })
  if (shown.coverId !== cover.id || shown.peekKey !== peekKey) {
    setOpen(shown.peekKey !== peekKey)
    setRotation(INITIAL)
    setShown({ coverId: cover.id, peekKey })
  }

  const facing = Math.cos((rotation.ry * Math.PI) / 180) >= 0 ? 'front' : 'back'

  function rotateBy(drx: number, dry: number) {
    setRotation((r) => ({ rx: clamp(r.rx + drx, -50, 50), ry: r.ry + dry }))
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, ...rotation, moved: false }
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    if (!d.moved) {
      d.moved = true
      setDragging(true)
    }
    setRotation({ rx: clamp(d.rx - dy * 0.35, -50, 50), ry: d.ry + dx * 0.5 })
  }

  function handlePointerUp() {
    // A tap without dragging opens/closes the cover.
    if (drag.current && !drag.current.moved) setOpen((o) => !o)
    drag.current = null
    setDragging(false)
  }

  function handlePointerCancel() {
    drag.current = null
    setDragging(false)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => rotateBy(0, -20),
      ArrowRight: () => rotateBy(0, 20),
      ArrowUp: () => rotateBy(12, 0),
      ArrowDown: () => rotateBy(-12, 0),
      Enter: () => setOpen((o) => !o),
      ' ': () => setOpen((o) => !o),
    }
    const action = actions[e.key]
    if (action) {
      e.preventDefault()
      action()
    }
  }

  const style = { '--open': open ? '172deg' : '0deg' } as CSSProperties
  const name = ownerName.trim()

  return (
    <div className="flex flex-col items-center">
      <div
        tabIndex={0}
        role="group"
        aria-roledescription="3D diary preview"
        aria-label={`${cover.name} diary${name ? ` for ${name}` : ''}, ${open ? 'cover open' : 'cover closed'}, showing the ${facing}`}
        aria-describedby={hintId}
        className="diary-scene"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleKeyDown}
      >
        <div
          className={`diary ${dragging ? 'is-dragging' : ''}`}
          style={{ ...style, transform: `rotateX(${rotation.rx}deg) rotateY(${rotation.ry}deg)` }}
        >
          <div className="diary-face diary-back" style={{ background: cover.palette.bg }}>
            <div className="flex h-full flex-col items-center justify-end gap-1 pb-[10%] opacity-80" style={{ color: cover.palette.ink }}>
              <span className="font-display text-2xl font-bold tracking-wide">cumid</span>
              <span className="text-[11px] tracking-[0.2em] uppercase">Small diaries. A little more you.</span>
            </div>
          </div>

          <span className="diary-edge diary-edge--v diary-edge--right" />
          <span className="diary-edge diary-edge--v diary-edge--left" />
          <span className="diary-edge diary-edge--h diary-edge--bottom" />
          <span className="diary-edge diary-edge--h diary-edge--top" />

          <div className="diary-face diary-page">
            <DiaryPage ownerName={ownerName} strokes={strokes} />
          </div>

          <div className="diary-cover" style={style}>
            <div key={cover.id} className="diary-face cover-swap shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]">
              <CoverArt cover={cover} />
            </div>
            <div
              className="diary-face diary-cover-inside flex flex-col items-center justify-center gap-3 bg-paper px-[10%] text-center text-ink"
              style={{ boxShadow: `inset 0 0 0 10px ${cover.palette.bg}` }}
            >
              <p className="font-hand text-[clamp(1.6rem,8vw,2.4rem)] leading-tight">{cover.tagline}</p>
              <p className="font-display text-sm font-bold tracking-wide opacity-70">
                cumid<span className="text-lavender-deep">.</span>
              </p>
            </div>
          </div>

          <div className="diary-spiral diary-spiral--front" aria-hidden="true">
            {Array.from({ length: RINGS }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <div className="diary-spiral diary-spiral--back" aria-hidden="true">
            {Array.from({ length: RINGS }, (_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>
      </div>
      <div className="diary-shadow" aria-hidden="true" />

      <p id={hintId} className="mt-1 text-center text-sm text-ink-soft">
        <span className="pointer-coarse:hidden">Drag to rotate · click to open</span>
        <span className="hidden pointer-coarse:inline">Swipe to rotate · tap to open</span>
        <span className="sr-only">. With the keyboard, use the arrow keys to rotate and Enter to open or close the cover.</span>
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <ControlButton onClick={() => setOpen((o) => !o)} pressed={open}>
          {open ? 'Close cover' : 'Peek inside'}
        </ControlButton>
        <ControlButton onClick={() => rotateBy(0, 180)}>Flip over</ControlButton>
        <ControlButton
          onClick={() => {
            setRotation(INITIAL)
            setOpen(false)
          }}
        >
          Reset
        </ControlButton>
      </div>
    </div>
  )
}

function ControlButton({ children, onClick, pressed }: { children: string; onClick: () => void; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className="rounded-full border border-ink/15 bg-paper px-4 py-2 text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:border-lavender-deep/50 aria-pressed:border-lavender-deep aria-pressed:bg-lavender-soft"
    >
      {children}
    </button>
  )
}
