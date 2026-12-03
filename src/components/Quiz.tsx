import { useEffect, useRef, useState, type FormEvent } from 'react'
import { QUESTIONS } from '../data/quiz'
import type { Answers } from '../lib/match'

interface QuizProps {
  onComplete: (answers: Answers) => void
  onExit: () => void
}

export function Quiz({ onComplete, onExit }: QuizProps) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const headingRef = useRef<HTMLHeadingElement>(null)

  const question = QUESTIONS[index]
  const selected = answers[question.id]
  const isLast = index === QUESTIONS.length - 1

  // Move focus to each new question so keyboard and screen-reader users land in the right place.
  useEffect(() => {
    headingRef.current?.focus()
  }, [index])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!selected) return
    if (isLast) onComplete(answers)
    else setIndex((i) => i + 1)
  }

  function handleBack() {
    if (index === 0) onExit()
    else setIndex((i) => i - 1)
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-xl">
      <ProgressBar current={index + 1} total={QUESTIONS.length} />

      <fieldset key={question.id} className="mt-8 animate-enter">
        <legend className="contents">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-3xl leading-tight font-semibold text-balance outline-none sm:text-4xl"
          >
            {question.prompt}
          </h2>
        </legend>

        <div className="mt-6 grid gap-3">
          {question.options.map((option, i) => (
            <label
              key={option.id}
              style={{ animationDelay: `${60 + i * 50}ms` }}
              className="group flex animate-enter cursor-pointer items-center gap-4 rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-lavender hover:shadow-md has-checked:border-lavender-deep has-checked:bg-lavender-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-lavender-deep"
            >
              <input
                type="radio"
                name={question.id}
                value={option.id}
                checked={selected === option.id}
                onChange={() => setAnswers((a) => ({ ...a, [question.id]: option.id }))}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-cream text-2xl transition group-has-checked:scale-110 group-has-checked:bg-paper"
              >
                {option.emoji}
              </span>
              <span className="flex-1 text-base leading-snug sm:text-lg">{option.label}</span>
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink/20 transition group-has-checked:border-lavender-deep group-has-checked:bg-lavender-deep"
              >
                <svg viewBox="0 0 12 12" className="size-3 scale-0 text-white transition group-has-checked:scale-100">
                  <path d="M2.5 6.5l2.2 2.2 4.8-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleBack}
          className="rounded-full px-4 py-2.5 font-medium text-ink-soft transition hover:bg-ink/5 hover:text-ink"
        >
          ← {index === 0 ? 'Home' : 'Back'}
        </button>
        <button
          type="submit"
          disabled={!selected}
          className="rounded-full bg-lavender-deep px-7 py-3 font-semibold text-white shadow-lg shadow-lavender-deep/25 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:bg-ink/25 disabled:shadow-none disabled:hover:translate-y-0"
        >
          {isLast ? 'Reveal my diary ✨' : 'Next →'}
        </button>
      </div>
    </form>
  )
}

function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div>
      <p className="text-sm font-medium text-ink-soft" id="quiz-progress-label">
        Question {current} of {total}
      </p>
      <div
        role="progressbar"
        aria-labelledby="quiz-progress-label"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10"
      >
        <div
          className="h-full rounded-full bg-lavender-deep transition-[width] duration-500 ease-out"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  )
}
