import type { CoverId } from '../data/covers'
import type { Stroke } from './doodle'

const FAVOURITES_KEY = 'cumid:favourites'
const PERSONAL_KEY = 'cumid:personal'

export interface Personal {
  name: string
  strokes: Stroke[]
}

// localStorage can throw (private mode, blocked storage). Everything saved here is a nice-to-have.

export function loadFavourites(): Set<CoverId> {
  try {
    const raw = localStorage.getItem(FAVOURITES_KEY)
    return new Set(raw ? (JSON.parse(raw) as CoverId[]) : [])
  } catch {
    return new Set()
  }
}

export function saveFavourites(favourites: Set<CoverId>): void {
  try {
    localStorage.setItem(FAVOURITES_KEY, JSON.stringify([...favourites]))
  } catch {
    /* ignore */
  }
}

export function loadPersonal(): Personal {
  try {
    const raw = localStorage.getItem(PERSONAL_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : null
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as Personal).name === 'string' &&
      Array.isArray((parsed as Personal).strokes)
    ) {
      return parsed as Personal
    }
  } catch {
    /* fall through */
  }
  return { name: '', strokes: [] }
}

export function savePersonal(personal: Personal): void {
  try {
    localStorage.setItem(PERSONAL_KEY, JSON.stringify(personal))
  } catch {
    /* ignore */
  }
}
