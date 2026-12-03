import type { CoverId } from '../data/covers'

const KEY = 'cumid:favourites'

/** localStorage can throw (private mode, blocked storage); favourites are a nice-to-have. */
export function loadFavourites(): Set<CoverId> {
  try {
    const raw = localStorage.getItem(KEY)
    return new Set(raw ? (JSON.parse(raw) as CoverId[]) : [])
  } catch {
    return new Set()
  }
}

export function saveFavourites(favourites: Set<CoverId>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...favourites]))
  } catch {
    /* ignore */
  }
}
