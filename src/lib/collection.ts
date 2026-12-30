import type { Artwork, Section } from '../data/artworks.ts'

export type CollectionFilters = { section: 'all' | Section; year: 'all' | 'undated' | number }
export const defaultFilters: CollectionFilters = { section: 'all', year: 'all' }

export function uniqueArtworks(items: readonly Artwork[]) {
  return items.filter((item, index) => items.findIndex((other) => other.id === item.id) === index)
}

export function collectionResults(items: readonly Artwork[], filters: CollectionFilters) {
  return uniqueArtworks(items).filter((item) =>
    (filters.section === 'all' || item.section === filters.section) &&
    (filters.year === 'all' || (filters.year === 'undated' ? item.year === null : item.year === filters.year)),
  )
}

export function collectionYears(items: readonly Artwork[]) {
  return [...new Set(items.flatMap((item) => item.year === null ? [] : [item.year]))].sort((a, b) => b - a)
}

export function sectionOrder(items: readonly Artwork[], id: string) {
  const section = items.find((item) => item.id === id)?.section
  return uniqueArtworks(items).filter((item) => item.section === section).map((item) => item.id)
}
