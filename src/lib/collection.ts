import type { Artwork, Section } from '../data/artworks.ts'
import { featuredArtworkIds, primaryArtworks } from '../data/editorial.ts'
import { chronologicalArtworks, uniqueArtworks } from './artworkOrder.ts'

export type CollectionFilters = {
  section: 'all' | Section
  medium: string
  year: 'all' | 'undated' | number
  order: 'featured' | 'newest' | 'oldest'
}
export const defaultFilters: CollectionFilters = { section: 'all', medium: 'all', year: 'all', order: 'featured' }

/** Match actual metadata labels by whitespace/case only. No filename or medium
 * inference, category whitelist, support removal, or mutation of display data. */
export function normalizeMedium(medium: Artwork['medium']): string | null {
  return medium?.trim().replace(/\s+/g, ' ').toLowerCase() || null
}

export function collectionMedia(items: readonly Artwork[], section: CollectionFilters['section']) {
  const available = new Map<string, string>()
  for (const item of items) {
    const value = normalizeMedium(item.medium)
    if ((section === 'all' || item.section === section) && value && !available.has(value)) available.set(value, item.medium!.trim().replace(/\s+/g, ' '))
  }
  return [...available].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }))
}

export function updateCollectionFilters(items: readonly Artwork[], filters: CollectionFilters, update: Partial<CollectionFilters>): CollectionFilters {
  const next = { ...filters, ...update }
  if (next.medium !== 'all' && !collectionMedia(items, next.section).some((medium) => medium.value === next.medium)) next.medium = 'all'
  return next
}

export function collectionResults(items: readonly Artwork[], filters: CollectionFilters) {
  const results = uniqueArtworks(items).filter((item) =>
    (filters.section === 'all' || item.section === filters.section) &&
    (filters.medium === 'all' || normalizeMedium(item.medium) === filters.medium) &&
    (filters.year === 'all' || (filters.year === 'undated' ? item.year === null : item.year === filters.year)),
  )
  if (filters.order !== 'featured') return chronologicalArtworks(results, filters.order)
  const featured = featuredArtworkIds.flatMap((id) => results.find((item) => item.id === id) ?? [])
  const selected = new Set(featured.map((item) => item.id))
  return [...featured, ...chronologicalArtworks(results.filter((item) => !selected.has(item.id)))]
}

export function collectionYears(items: readonly Artwork[]) {
  return [...new Set(items.flatMap((item) => item.year === null ? [] : [item.year]))].sort((a, b) => b - a)
}

export function sectionOrder(items: readonly Artwork[], id: string) {
  const primary = primaryArtworks(items)
  const section = primary.find((item) => item.id === id)?.section
  return chronologicalArtworks(primary.filter((item) => item.section === section)).map((item) => item.id)
}
