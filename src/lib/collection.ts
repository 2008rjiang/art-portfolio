import type { Artwork, Section } from '../data/artworks.ts'

export const mediumCategories = ['Oil', 'Acrylic', 'Charcoal', 'Pencil'] as const
export type MediumCategory = typeof mediumCategories[number]
export type CollectionFilters = {
  section: 'all' | Section
  medium: 'all' | MediumCategory
  year: 'all' | 'undated' | number
  order: 'newest' | 'oldest'
}
export const defaultFilters: CollectionFilters = { section: 'all', medium: 'all', year: 'all', order: 'newest' }

/** Normalize only explicit medium labels, never filenames. Recognized labels are
 * Oil/Acrylic/Charcoal/Pencil or Graphite pencil, optionally "on" a known support.
 * Mixed, compound, ambiguous (e.g. oil pastel), and unknown labels return null;
 * those records stay visible under All without acquiring an invented category. */
export function normalizeMedium(medium: Artwork['medium']): MediumCategory | null {
  const label = medium?.trim().toLowerCase().replace(/\s+/g, ' ')
    .replace(/ on (canvas|paper|board|wood|linen|panel)$/, '')
  switch (label) {
    case 'oil': return 'Oil'
    case 'acrylic': return 'Acrylic'
    case 'charcoal': return 'Charcoal'
    case 'pencil':
    case 'graphite pencil': return 'Pencil'
    default: return null
  }
}

export function collectionMedia(items: readonly Artwork[], section: CollectionFilters['section']) {
  const available = new Set(items.filter((item) => section === 'all' || item.section === section).map((item) => normalizeMedium(item.medium)))
  return mediumCategories.filter((medium) => available.has(medium))
}

export function updateCollectionFilters(items: readonly Artwork[], filters: CollectionFilters, update: Partial<CollectionFilters>): CollectionFilters {
  const next = { ...filters, ...update }
  if (next.medium !== 'all' && !collectionMedia(items, next.section).includes(next.medium)) next.medium = 'all'
  return next
}

export function uniqueArtworks(items: readonly Artwork[]) {
  return items.filter((item, index) => items.findIndex((other) => other.id === item.id) === index)
}

export function collectionResults(items: readonly Artwork[], filters: CollectionFilters) {
  return uniqueArtworks(items).filter((item) =>
    (filters.section === 'all' || item.section === filters.section) &&
    (filters.medium === 'all' || normalizeMedium(item.medium) === filters.medium) &&
    (filters.year === 'all' || (filters.year === 'undated' ? item.year === null : item.year === filters.year)),
  ).sort((a, b) => {
    // filter() created a new array: sorting never mutates the data/book order.
    if (a.year === null) return b.year === null ? 0 : 1
    if (b.year === null) return -1
    // Equal years compare as zero, retaining stable source order in either mode.
    return filters.order === 'oldest' ? a.year - b.year : b.year - a.year
  })
}

export function collectionYears(items: readonly Artwork[]) {
  return [...new Set(items.flatMap((item) => item.year === null ? [] : [item.year]))].sort((a, b) => b - a)
}

export function sectionOrder(items: readonly Artwork[], id: string) {
  const section = items.find((item) => item.id === id)?.section
  return uniqueArtworks(items).filter((item) => item.section === section).map((item) => item.id)
}
