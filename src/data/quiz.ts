import type { CoverId } from './covers'

export interface QuizOption {
  id: string
  label: string
  emoji: string
  /** Points this answer gives to each cover */
  weights: Partial<Record<CoverId, number>>
}

export interface QuizQuestion {
  id: string
  prompt: string
  options: readonly QuizOption[]
}

export const QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'night',
    prompt: 'It’s 11 PM. Where’s your head at?',
    options: [
      { id: 'chai', emoji: '🫖', label: 'Chai, fairy lights, writing feelings I’ll never send', weights: { 'lavender-bloom': 3, 'soft-looks': 1 } },
      { id: 'tomorrow', emoji: '📅', label: 'Planning tomorrow. Starting tomorrow. Obviously.', weights: { 'kal-se-productive': 3, 'desi-by-default': 1 } },
      { id: 'five-year', emoji: '🚀', label: 'Drafting a 5-year plan, and a backup plan', weights: { 'plans-in-overdrive': 3 } },
      { id: 'horror', emoji: '👻', label: 'Horror movie, lights off, totally fine', weights: { 'boo-whatever': 3 } },
    ],
  },
  {
    id: 'friends',
    prompt: 'Your friends would describe you as…',
    options: [
      { id: 'sweet', emoji: '🎀', label: 'Sweet, until you’re not', weights: { 'soft-looks': 3, 'boo-whatever': 1 } },
      { id: 'planner', emoji: '📊', label: 'The one with the plan (and the spreadsheet)', weights: { 'plans-in-overdrive': 3 } },
      { id: 'favourite', emoji: '🏠', label: 'Mummy’s favourite, every single time', weights: { 'desi-by-default': 3 } },
      { id: 'dreamy', emoji: '🌙', label: 'Calm, dreamy, a little poetic', weights: { 'lavender-bloom': 3 } },
    ],
  },
  {
    id: 'snack',
    prompt: 'Pick a study-session snack.',
    options: [
      { id: 'parle', emoji: '☕', label: 'Cutting chai + Parle-G. Non-negotiable.', weights: { 'desi-by-default': 3, 'kal-se-productive': 1 } },
      { id: 'fast', emoji: '⚡', label: 'Whatever’s fastest. No time.', weights: { 'plans-in-overdrive': 3 } },
      { id: 'gummies', emoji: '🍬', label: 'Gummy bears, sorted by colour', weights: { 'soft-looks': 2, 'lavender-bloom': 1 } },
      { id: 'maggi', emoji: '🍜', label: 'Midnight Maggi I didn’t plan for', weights: { 'kal-se-productive': 2, 'boo-whatever': 2 } },
    ],
  },
  {
    id: 'first-page',
    prompt: 'What goes on page one?',
    options: [
      { id: 'todo', emoji: '✅', label: 'A to-do list I’ll rewrite three times', weights: { 'kal-se-productive': 3 } },
      { id: 'flowers', emoji: '🌸', label: 'Pressed flowers and soft little thoughts', weights: { 'lavender-bloom': 3 } },
      { id: 'opinions', emoji: '📢', label: 'Unpopular opinions, ranked', weights: { 'soft-looks': 2, 'boo-whatever': 2 } },
      { id: 'nani', emoji: '👵', label: 'Ticket stubs, recipes and Nani’s advice', weights: { 'desi-by-default': 3 } },
    ],
  },
]
