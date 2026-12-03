import { useEffect, useRef } from 'react'
import { getCover } from '../data/covers'
import { CoverArt } from './CoverArt'

const FAN = ['lavender-bloom', 'kal-se-productive', 'boo-whatever'] as const

export function Intro({ onStart, returning }: { onStart: () => void; returning: boolean }) {
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (returning) buttonRef.current?.focus()
  }, [returning])

  return (
    <section aria-labelledby="intro-heading" className="mx-auto flex max-w-2xl animate-enter flex-col items-center text-center">
      <div className="fan relative mb-10 h-40 w-56" aria-hidden="true">
        {FAN.map((id, i) => (
          <div
            key={id}
            className="absolute top-0 left-1/2 -ml-20 size-40 overflow-hidden rounded-lg shadow-xl shadow-ink/15"
            style={{ transform: `rotate(${(i - 1) * 10}deg) translateX(${(i - 1) * 12}px)`, zIndex: i === 1 ? 2 : 1 }}
          >
            <CoverArt cover={getCover(id)} compact />
          </div>
        ))}
      </div>

      <p className="text-sm font-semibold tracking-[0.2em] text-lavender-deep uppercase">Cover Matcher</p>
      <h1 id="intro-heading" className="mt-3 font-display text-5xl leading-[1.02] font-semibold text-balance sm:text-6xl">
        Which CUMID diary are you?
      </h1>
      <p className="mt-5 max-w-md text-lg text-ink-soft">
        Four questions. Thirty seconds. Zero judgement (mostly). Then spin, flip and peek inside the diary that matches your mood.
      </p>
      <button
        ref={buttonRef}
        type="button"
        onClick={onStart}
        className="mt-9 rounded-full bg-lavender-deep px-9 py-4 text-lg font-semibold text-white shadow-lg shadow-lavender-deep/30 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
      >
        Find my diary →
      </button>
    </section>
  )
}
