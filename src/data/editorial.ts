import type { Artwork } from './artworks.ts'

/** Edit editorial choices here; artwork records, titles and dates stay intact. */
export const editorial = {
  featuredArtworkIds: ['balance', 'fleeting-eternity', 'oil-portrait-study'],
  notebook: {
    afterYear: 2022,
    exceptions: ['balance', 'masquerade', 'abstract-acrylic-1', 'sisters', 'sketch-study-2'],
  },
} as const

export const featuredArtworkIds = editorial.featuredArtworkIds

export function primaryArtworks(items: readonly Artwork[]) {
  const exceptions = new Set<string>(editorial.notebook.exceptions)
  return items.filter((artwork) => (artwork.year !== null && artwork.year > editorial.notebook.afterYear) || exceptions.has(artwork.id))
}
