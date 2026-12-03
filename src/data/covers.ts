export type CoverId =
  | 'lavender-bloom'
  | 'soft-looks'
  | 'plans-in-overdrive'
  | 'kal-se-productive'
  | 'boo-whatever'
  | 'desi-by-default'

export interface Cover {
  id: CoverId
  name: string
  collection: 'Floral' | 'Cute' | 'Cars & Jets' | 'Hinglish' | 'Originals'
  /** Short line, as used on cumid.store */
  tagline: string
  /** Why the quiz picked this cover for you */
  matchLine: string
  palette: { bg: string; ink: string; accent: string }
  /** Optional real cover artwork. When set, it replaces the illustrated cover. */
  image?: string
}

export const PRICE = 149
export const MRP = 200
export const WHATSAPP_NUMBER = '919201871597'

export const COVERS: readonly Cover[] = [
  {
    id: 'lavender-bloom',
    name: 'Lavender Bloom',
    collection: 'Floral',
    tagline: 'For your late-night notes.',
    matchLine: 'You write things down so they feel lighter. This one is made for slow, soft pages.',
    palette: { bg: '#C7B3E6', ink: '#3D2A63', accent: '#F4ECFF' },
  },
  {
    id: 'soft-looks',
    name: 'Soft Looks, Strong Opinions',
    collection: 'Cute',
    tagline: 'Sweet cover. Clear opinions.',
    matchLine: 'Cute on the outside, a sharp take on the inside. Your opinions deserve a matching cover.',
    palette: { bg: '#F6C9D3', ink: '#5A2235', accent: '#FF8FA8' },
  },
  {
    id: 'plans-in-overdrive',
    name: 'Plans in Overdrive',
    collection: 'Cars & Jets',
    tagline: 'Ideas in the fast lane.',
    matchLine: 'You have already planned the plan, and the backup plan. This one keeps up.',
    palette: { bg: '#1F2C4F', ink: '#F5C84B', accent: '#FFFFFF' },
  },
  {
    id: 'kal-se-productive',
    name: 'Kal Se Productive',
    collection: 'Hinglish',
    tagline: 'Tomorrow looks productive.',
    matchLine: 'Big plans, flexible timelines. Today’s list is tomorrow’s motivation. Respect.',
    palette: { bg: '#F4C54E', ink: '#3B2A10', accent: '#FFF6DA' },
  },
  {
    id: 'boo-whatever',
    name: 'Boo. Whatever.',
    collection: 'Cute',
    tagline: 'A little spooky. Mostly unbothered.',
    matchLine: 'Unbothered, a little mysterious, and secretly very organised.',
    palette: { bg: '#2C2A36', ink: '#F3EEE4', accent: '#B9A3E3' },
  },
  {
    id: 'desi-by-default',
    name: 'Desi by Default',
    collection: 'Originals',
    tagline: 'Everyday India, on your cover.',
    matchLine: 'Cutting chai, family group chats and Nani’s advice. You carry home with you, everywhere.',
    palette: { bg: '#D8643A', ink: '#FFF4E6', accent: '#F7C873' },
  },
]

export function getCover(id: CoverId): Cover {
  const cover = COVERS.find((c) => c.id === id)
  if (!cover) throw new Error(`Unknown cover: ${id}`)
  return cover
}
