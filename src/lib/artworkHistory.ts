import { artworks } from '../data/artworks.ts'
import { pages } from '../data/bookLayout.ts'
import { primaryArtworks } from '../data/editorial.ts'
import { collectionResults, defaultFilters, sectionOrder } from './collection.ts'
import type { CollectionContext, OverlayState } from './overlayState.ts'

export const historyNamespace = '__rachelPortfolio'
export type ReturnFocus = { kind: 'artwork'; id: string } | { kind: 'collection' | 'about' }
export type PortfolioEntry = {
  version: 1; key: string; position: string; overlay: OverlayState
  focus?: ReturnFocus; returnKey?: string
}
const artworkIds = new Set(artworks.map((artwork) => artwork.id))
const primaryIds = new Set(primaryArtworks(artworks).map((artwork) => artwork.id))
const pageIds = new Set(pages.map((page) => page.id))
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

function validContext(value: unknown): value is CollectionContext {
  if (!record(value) || !record(value.filters)) return false
  const filters = value.filters
  return ['all', 'paintings', 'sketches'].includes(String(filters.section)) && typeof filters.medium === 'string'
    && (filters.year === 'all' || filters.year === 'undated' || typeof filters.year === 'number' && Number.isFinite(filters.year))
    && ['featured', 'newest', 'oldest'].includes(String(filters.order))
    && typeof value.scrollTop === 'number' && Number.isFinite(value.scrollTop) && value.scrollTop >= 0
    && (value.focusArtworkId === undefined || typeof value.focusArtworkId === 'string' && artworkIds.has(value.focusArtworkId))
    && (value.revealArtwork === undefined || typeof value.revealArtwork === 'boolean')
}

function storedEntry(state: unknown): PortfolioEntry | null {
  const candidate = record(state) ? state[historyNamespace] : null
  if (!record(candidate) || candidate.version !== 1 || typeof candidate.key !== 'string' || typeof candidate.position !== 'string' || !pageIds.has(candidate.position) || !record(candidate.overlay)) return null
  const overlay = candidate.overlay
  if (overlay.view === 'collection' && !validContext(overlay.context)) return null
  if (overlay.view === 'detail' && !(typeof overlay.artworkId === 'string' && artworkIds.has(overlay.artworkId)
    && Array.isArray(overlay.order) && overlay.order.includes(overlay.artworkId) && overlay.order.every((id) => typeof id === 'string' && artworkIds.has(id))
    && record(overlay.returnTo) && (overlay.returnTo.view === 'book' || overlay.returnTo.view === 'collection' && validContext(overlay.returnTo.context)))) return null
  if (!['closed', 'about', 'collection', 'detail'].includes(String(overlay.view))) return null
  if (candidate.focus !== undefined && !(record(candidate.focus) && (candidate.focus.kind === 'about' || candidate.focus.kind === 'collection' || candidate.focus.kind === 'artwork' && typeof candidate.focus.id === 'string' && artworkIds.has(candidate.focus.id)))) return null
  if (candidate.returnKey !== undefined && typeof candidate.returnKey !== 'string') return null
  return candidate as PortfolioEntry
}

export function artworkUrl(href: string, artworkId?: string) {
  const url = new URL(href)
  if (artworkId) url.searchParams.set('artwork', artworkId)
  else url.searchParams.delete('artwork')
  return `${url.pathname}${url.search}${url.hash}`
}

/** Direct links have a local close destination without inserting a fake Back
 * entry. Internally opened links retain their serialized origin across refresh. */
export function readPortfolioEntry(href: string, state: unknown, key: string, restoringHistory = false): PortfolioEntry {
  const url = new URL(href), id = url.searchParams.get('artwork')
  const stored = storedEntry(state)
  if (id && artworkIds.has(id)) {
    if (stored?.overlay.view === 'detail' && stored.overlay.artworkId === id) return stored
    const primary = primaryIds.has(id)
    return {
      version: 1, key, position: primary ? id : 'welcome',
      focus: primary ? { kind: 'artwork', id } : { kind: 'collection' },
      overlay: {
        view: 'detail', artworkId: id,
        order: primary ? sectionOrder(artworks, id) : collectionResults(artworks, defaultFilters).map((artwork) => artwork.id),
        returnTo: primary ? { view: 'book' } : { view: 'collection', context: { filters: { ...defaultFilters }, scrollTop: 0, focusArtworkId: id, revealArtwork: true } },
      },
    }
  }
  if (!url.searchParams.has('artwork') && stored && stored.overlay.view !== 'detail') {
    // A plain reload/remount starts with closed overlays. A real Back/Forward
    // restores the exact gallery/About context represented by that entry.
    return restoringHistory ? stored : { ...stored, overlay: { view: 'closed' }, returnKey: undefined }
  }
  return { version: 1, key, position: 'welcome', overlay: { view: 'closed' } }
}

export function baseBeforeDetail(entry: PortfolioEntry, detail: Extract<OverlayState, { view: 'detail' }>): PortfolioEntry {
  return { ...entry, returnKey: undefined, overlay: detail.returnTo.view === 'collection' ? { view: 'collection', context: detail.returnTo.context } : { view: 'closed' } }
}
