import { useState } from 'react'
import { Intro } from './components/Intro'
import { Quiz } from './components/Quiz'
import { Result } from './components/Result'
import { rankCovers, type MatchResult } from './lib/match'

type Stage = { name: 'intro'; returning: boolean } | { name: 'quiz' } | { name: 'result'; ranking: MatchResult[] }

export default function App() {
  const [stage, setStage] = useState<Stage>({ name: 'intro', returning: false })

  return (
    // z-10 keeps the page above the animated cover world, which is portalled behind it.
    <div className="relative z-10 flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <a href="https://cumid.store" className="font-display text-2xl font-bold tracking-tight">
          cumid<span className="text-lavender-deep">.</span>
        </a>
        <span className="rounded-full bg-paper px-3 py-1 text-xs font-medium text-ink-soft shadow-sm">Pocket diaries · ₹149</span>
      </header>

      <main className="flex flex-1 items-center px-4 py-8 sm:px-6 sm:py-12">
        {stage.name === 'intro' && <Intro returning={stage.returning} onStart={() => setStage({ name: 'quiz' })} />}
        {stage.name === 'quiz' && (
          <Quiz
            onExit={() => setStage({ name: 'intro', returning: true })}
            onComplete={(answers) => setStage({ name: 'result', ranking: rankCovers(answers) })}
          />
        )}
        {stage.name === 'result' && <Result ranking={stage.ranking} onRetake={() => setStage({ name: 'quiz' })} />}
      </main>

      <footer className="px-4 pb-6 text-center text-xs text-ink-soft">
        A prototype for cumid.store · covers illustrated as stand-ins for the real artwork
      </footer>
    </div>
  )
}
