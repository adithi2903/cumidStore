import { useCallback, useEffect, useRef, useState } from 'react'
import { COVERS, MRP, PRICE, getCover, type CoverId } from '../data/covers'
import type { MatchResult } from '../lib/match'
import { makeShareCard } from '../lib/shareCard'
import { loadFavourites, loadPersonal, saveFavourites, savePersonal, type Personal } from '../lib/storage'
import { whatsappOrderLink } from '../lib/whatsapp'
import { CoverArt } from './CoverArt'
import { CoverWorld } from './CoverWorld'
import { Diary3D } from './Diary3D'
import { DoodlePad } from './DoodlePad'
import { FavouriteButton } from './FavouriteButton'
import { ShareDialog, type ShareState } from './ShareDialog'
import { Toast, type ToastMessage } from './Toast'

interface ResultProps {
  ranking: MatchResult[]
  onRetake: () => void
}

const secondaryButton =
  'flex items-center justify-center gap-2 rounded-full border-2 border-ink/10 bg-paper px-4 py-3 font-semibold shadow-sm transition hover:-translate-y-0.5 hover:border-lavender-deep/50 active:translate-y-0 aria-expanded:border-lavender-deep aria-expanded:bg-lavender-soft'

export function Result({ ranking, onRetake }: ResultProps) {
  const best = ranking[0]
  const [activeId, setActiveId] = useState<CoverId>(best.coverId)
  const [quantity, setQuantity] = useState(1)
  const [favourites, setFavourites] = useState(loadFavourites)
  const [personal, setPersonal] = useState(loadPersonal)
  const [editing, setEditing] = useState(false)
  const [peekKey, setPeekKey] = useState(0)
  const [share, setShare] = useState<ShareState | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const artRef = useRef<HTMLDivElement>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const shareRequest = useRef(0)

  const cover = getCover(activeId)
  const match = ranking.find((r) => r.coverId === activeId)
  const isBest = activeId === best.coverId
  const runnerUps = new Set(ranking.slice(1, 3).map((r) => r.coverId))
  const name = personal.name.trim()

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  const showToast = useCallback((text: string) => setToast({ id: Date.now(), text }), [])
  const dismissToast = useCallback(() => setToast(null), [])

  /** On phones the diary sits above the swatches, so bring it back into view when switching. */
  function previewCover(id: CoverId) {
    setActiveId(id)
    const el = previewRef.current
    if (!el) return
    const { top, bottom } = el.getBoundingClientRect()
    if (top < 0 || bottom > window.innerHeight) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
    }
  }

  function toggleFavourite() {
    const next = new Set(favourites)
    if (next.has(activeId)) {
      next.delete(activeId)
      showToast('Removed from favourites')
    } else {
      next.add(activeId)
      showToast(`♥ ${cover.name} saved to favourites`)
    }
    setFavourites(next)
    saveFavourites(next)
  }

  function updatePersonal(next: Personal) {
    setPersonal(next)
    savePersonal(next)
  }

  function toggleEditing() {
    const next = !editing
    setEditing(next)
    // Open the diary so the name and doodle appear on the 3D page as you make them.
    if (next) setPeekKey((k) => k + 1)
  }

  function startFresh() {
    updatePersonal({ name: '', strokes: [] })
    showToast('Cleared. Fresh page ✨')
    // The button disables itself, so move focus somewhere useful: the empty name field.
    document.getElementById('owner-name')?.focus()
  }

  function finishEditing() {
    setEditing(false)
    // Hidden content can't keep focus, so hand it back to the button that opened the panel.
    editButtonRef.current?.focus({ preventScroll: true })
    showToast(name || personal.strokes.length ? 'Saved to your diary ✨' : 'All done')
    // On phones the diary is above the panel, so bring it back into view to show the result.
    const el = previewRef.current
    if (el && el.getBoundingClientRect().top < 0) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }
  }

  async function openShare() {
    const request = ++shareRequest.current
    setShare({ status: 'loading' })
    try {
      const blob = await makeShareCard({
        cover,
        percent: match?.percent ?? 90,
        ownerName: personal.name,
        strokes: personal.strokes,
        art: artRef.current,
      })
      if (request !== shareRequest.current) return // closed while we were drawing
      setShare({ status: 'ready', blob, url: URL.createObjectURL(blob) })
    } catch {
      if (request !== shareRequest.current) return
      setShare(null)
      showToast('Couldn’t make the card. Please try again.')
    }
  }

  function closeShare() {
    shareRequest.current++
    if (share?.status === 'ready') URL.revokeObjectURL(share.url)
    setShare(null)
  }

  return (
    <section aria-labelledby="result-heading" className="mx-auto w-full max-w-5xl">
      <CoverWorld coverId={activeId} />
      {/* Source artwork for the share card */}
      <div ref={artRef} hidden>
        <CoverArt cover={cover} compact />
      </div>

      <div className="grid gap-10 md:grid-cols-2 md:items-start md:gap-14">
        <div ref={previewRef} className="animate-enter md:sticky md:top-8 md:pt-6">
          <Diary3D cover={cover} ownerName={personal.name} strokes={personal.strokes} peekKey={peekKey} />
        </div>

        <div className="animate-enter [animation-delay:120ms]">
          <p className="inline-flex items-center gap-2 rounded-full bg-lavender-soft px-3 py-1 text-sm font-semibold text-lavender-deep">
            {isBest ? (name ? `✨ ${name}’s match` : '✨ Your match') : 'Previewing'}
            {match && <span className="rounded-full bg-paper px-2 py-0.5 tabular-nums">{match.percent}% you</span>}
          </p>

          <h2
            id="result-heading"
            ref={headingRef}
            tabIndex={-1}
            className="mt-4 font-display text-4xl leading-[1.05] font-semibold text-balance outline-none sm:text-5xl"
          >
            {cover.name}
          </h2>
          <p className="mt-2 text-sm font-medium tracking-wide text-ink-soft uppercase">{cover.collection} collection</p>
          <p className="mt-4 text-lg text-ink-soft">
            <span className="font-display text-ink italic">“{cover.tagline}”</span> {cover.matchLine}
          </p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-3xl font-semibold">₹{PRICE}</span>
            <span className="text-ink-soft line-through">₹{MRP}</span>
            <span className="rounded-full bg-[#e3f5e9] px-2 py-0.5 text-sm font-semibold text-whatsapp">Save ₹{MRP - PRICE}</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper value={quantity} onChange={setQuantity} />
            <FavouriteButton active={favourites.has(activeId)} label={cover.name} onToggle={toggleFavourite} />
          </div>

          <a
            href={whatsappOrderLink(cover, quantity)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => showToast('Opening WhatsApp with your order…')}
            className="group mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-whatsapp/25 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
          >
            <WhatsAppIcon />
            Pre-order on WhatsApp · ₹{PRICE * quantity}
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <p className="mt-2 text-center text-sm text-ink-soft">Made to order · ships within 14 days · ₹50 shipping</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              ref={editButtonRef}
              type="button"
              aria-expanded={editing}
              aria-controls="personalise"
              onClick={toggleEditing}
              className={secondaryButton}
            >
              <span aria-hidden="true">✏️</span> {name || personal.strokes.length ? 'Edit my diary' : 'Make it yours'}
            </button>
            <button type="button" aria-haspopup="dialog" onClick={openShare} className={secondaryButton}>
              <span aria-hidden="true">📸</span> Share my diary
            </button>
          </div>

          <div
            id="personalise"
            hidden={!editing}
            className="mt-4 rounded-3xl border border-ink/10 bg-paper/85 p-5 shadow-sm backdrop-blur-sm"
          >
            <label htmlFor="owner-name" className="font-semibold">
              Your name
            </label>
            <p id="owner-name-hint" className="text-sm text-ink-soft">
              It goes on the first page and on your share card. Saved on this device only.
            </p>
            <input
              id="owner-name"
              aria-describedby="owner-name-hint"
              value={personal.name}
              maxLength={20}
              autoComplete="given-name"
              placeholder="e.g. Ananya"
              onChange={(e) => updatePersonal({ ...personal, name: e.target.value })}
              className="mt-2 w-full rounded-xl border-2 border-ink/10 bg-cream px-4 py-3 text-lg transition focus:border-lavender-deep"
            />

            <p className="mt-5 font-semibold">Doodle on page one</p>
            <p className="text-sm text-ink-soft">Optional. Draw with your mouse, finger or a stylus.</p>
            <div className="mt-3">
              <DoodlePad
                ownerName={personal.name}
                strokes={personal.strokes}
                onChange={(strokes) => updatePersonal({ ...personal, strokes })}
              />
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={startFresh}
                disabled={!personal.name && !personal.strokes.length}
                className="rounded-full px-4 py-2 text-sm font-medium text-ink-soft underline underline-offset-4 transition hover:bg-ink/5 hover:text-ink disabled:cursor-not-allowed disabled:no-underline disabled:opacity-40 disabled:hover:bg-transparent"
              >
                Start fresh (clear name and doodle)
              </button>
            </div>

            <button
              type="button"
              onClick={finishEditing}
              className="mt-2 w-full rounded-full bg-lavender-deep px-6 py-3.5 font-semibold text-white shadow-lg shadow-lavender-deep/25 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
            >
              Done ✓
            </button>
          </div>
        </div>
      </div>

      <fieldset className="mt-14 animate-enter [animation-delay:240ms]">
        <legend className="font-display text-xl font-semibold">Not feeling it? Preview another cover</legend>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {COVERS.map((c) => (
            <label key={c.id} className="group cursor-pointer text-center">
              <input
                type="radio"
                name="preview-cover"
                value={c.id}
                checked={activeId === c.id}
                onChange={() => previewCover(c.id)}
                className="peer sr-only"
              />
              <span className="relative block aspect-square overflow-hidden rounded-xl shadow-sm ring-2 ring-transparent ring-offset-2 ring-offset-cream transition group-hover:-translate-y-1 group-hover:shadow-md peer-checked:ring-lavender-deep peer-focus-visible:ring-lavender-deep">
                <CoverArt cover={c} compact />
                {c.id === best.coverId && <Badge>Best match</Badge>}
                {runnerUps.has(c.id) && <Badge>Also you</Badge>}
              </span>
              <span className="mt-2 block text-xs leading-tight font-medium text-ink-soft peer-checked:text-ink">{c.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-10 text-center">
        <button
          type="button"
          onClick={onRetake}
          className="rounded-full px-5 py-2.5 font-medium text-lavender-deep underline-offset-4 transition hover:bg-lavender-soft hover:underline"
        >
          ↺ Retake the quiz
        </button>
      </div>

      <ShareDialog
        state={share}
        coverName={cover.name}
        fileName={`cumid-${cover.id}.png`}
        shareText={`My CUMID diary is ${cover.name} 📒 Which one are you?`}
        onClose={closeShare}
        onMessage={showToast}
      />
      <Toast toast={toast} onDismiss={dismissToast} />
    </section>
  )
}

function Badge({ children }: { children: string }) {
  return (
    <span className="absolute inset-x-1 bottom-1 rounded-full bg-paper/95 px-1 py-0.5 text-[10px] font-bold tracking-wide text-ink uppercase">
      {children}
    </span>
  )
}

function QuantityStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const btn =
    'grid size-11 place-items-center rounded-full text-xl font-semibold transition hover:bg-lavender-soft disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <div role="group" aria-label="Quantity" className="flex items-center gap-1 rounded-full border-2 border-ink/10 bg-paper p-1">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        −
      </button>
      <output aria-live="polite" className="w-8 text-center text-lg font-semibold tabular-nums">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= 10} aria-label="Increase quantity">
        +
      </button>
    </div>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 transition group-hover:rotate-[-8deg]" aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
    </svg>
  )
}
