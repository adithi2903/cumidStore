import { COVERS, type CoverId } from '../data/covers'
import { QUESTIONS, type QuizQuestion } from '../data/quiz'

/** questionId -> optionId */
export type Answers = Record<string, string>

export interface MatchResult {
  coverId: CoverId
  score: number
  /** Friendly 0–100 "how much you" percentage */
  percent: number
}

function maxPointsFor(coverId: CoverId, questions: readonly QuizQuestion[]): number {
  return questions.reduce(
    (sum, q) => sum + Math.max(0, ...q.options.map((o) => o.weights[coverId] ?? 0)),
    0,
  )
}

/**
 * Scores every cover against the answers and returns them best-first.
 * Ties go to the cover favoured by the most recent answer, then catalogue order,
 * so the same answers always give the same result.
 */
export function rankCovers(answers: Answers, questions: readonly QuizQuestion[] = QUESTIONS): MatchResult[] {
  const scores = new Map<CoverId, number>(COVERS.map((c) => [c.id, 0]))
  const recency = new Map<CoverId, number>()

  questions.forEach((q, qIndex) => {
    const option = q.options.find((o) => o.id === answers[q.id])
    if (!option) return
    for (const [id, points] of Object.entries(option.weights) as [CoverId, number][]) {
      scores.set(id, (scores.get(id) ?? 0) + points)
      recency.set(id, qIndex)
    }
  })

  return COVERS.map((cover, order) => {
    const score = scores.get(cover.id) ?? 0
    const max = maxPointsFor(cover.id, questions) || 1
    return { coverId: cover.id, score, percent: Math.round(55 + 44 * (score / max)), order }
  })
    .sort(
      (a, b) =>
        b.score - a.score ||
        (recency.get(b.coverId) ?? -1) - (recency.get(a.coverId) ?? -1) ||
        a.order - b.order,
    )
    .map(({ coverId, score, percent }) => ({ coverId, score, percent }))
}
