import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { Cover } from '../data/covers'
import { CoverArt } from './CoverArt'

const INITIAL = { rx: 14, ry: -24 }
const RINGS = 14
const DRAG_THRESHOLD = 6

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

interface Diary3DProps {
  cover: Cover
}

export function Diary3D({ cover }: Diary3DProps) {
  const [rotation, setRotation] = useState(INITIAL)
  const [open, setOpen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; y: number; rx: number; ry: number; moved: boolean } | null>(null)
  const hintId = useId()

  // A new cover starts closed and facing front (adjusting state during render, per the React docs).
  const [shownCoverId, setShownCoverId] = useState(cover.id)
  if (shownCoverId !== cover.id) {
    setShownCoverId(cover.id)
    setOpen(false)
    setRotation(INITIAL)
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

  return (
    <div className="flex flex-col items-center">
      <div
        tabIndex={0}
        role="group"
        aria-roledescription="3D diary preview"
        aria-label={`${cover.name} diary, ${open ? 'cover open' : 'cover closed'}, showing the ${facing}`}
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
            <div className="px-[9%] pt-[16%] font-hand text-[clamp(1.1rem,5vw,1.55rem)] leading-[28px] text-ink/80">
              <p>kal se pakka:</p>
              <p>1. drink water</p>
              <p>2. finish that thing</p>
              <p>3. buy another diary ✿</p>
            </div>
          </div>

          <div className="diary-cover" style={style}>
            <div key={cover.id} className="diary-face cover-swap shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]">
              <CoverArt cover={cover} />
            </div>
            <div className="diary-face diary-cover-inside grid place-items-center bg-paper">
              <p className="font-hand text-2xl text-ink/70">
                this diary belongs to
                <span className="mt-1 block border-b-2 border-dashed border-ink/25">&nbsp;</span>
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
