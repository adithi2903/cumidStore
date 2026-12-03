/** A point on the diary page, in page units: 0–100 on both axes, so drawings scale to any size. */
export type Point = readonly [number, number]

export interface Stroke {
  color: string
  /** Line width in page units */
  size: number
  points: Point[]
}

export const PEN_COLOURS = [
  { name: 'Ink', value: '#2a2238' },
  { name: 'Lavender', value: '#6a4fa6' },
  { name: 'Rose', value: '#e0527a' },
  { name: 'Marigold', value: '#e08a1e' },
] as const

/** Smooth SVG path through the points (quadratic curves between midpoints). Works for SVG and Canvas Path2D. */
export function strokePath(points: readonly Point[]): string {
  if (points.length === 0) return ''
  const [x0, y0] = points[0]
  if (points.length === 1) return `M${x0} ${y0} l0.01 0`
  let d = `M${x0} ${y0}`
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]
    const [nx, ny] = points[i + 1]
    d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`
  }
  const [lx, ly] = points[points.length - 1]
  return `${d} L${lx} ${ly}`
}
