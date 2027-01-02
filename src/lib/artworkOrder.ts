import type { Artwork } from '../data/artworks.ts'

export function uniqueArtworks(items: readonly Artwork[]) {
  return items.filter((item, index) => items.findIndex((other) => other.id === item.id) === index)
}

/** Stable year ordering only: no inferred dates, null years last both ways.
 * Sorting a fresh array preserves the source records and equal-year order. */
export function chronologicalArtworks(items: readonly Artwork[], direction: 'newest' | 'oldest' = 'newest') {
  return uniqueArtworks(items).sort((a, b) => {
    if (a.year === null) return b.year === null ? 0 : 1
    if (b.year === null) return -1
    return direction === 'oldest' ? a.year - b.year : b.year - a.year
  })
}
