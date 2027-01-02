import { artworks } from '../data/artworks.ts'
import { pages } from '../data/bookLayout.ts'
import { featuredArtworkIds, primaryArtworks } from '../data/editorial.ts'
import { collectionResults, defaultFilters, sectionOrder } from './collection.ts'
import type { CollectionContext, OverlayState } from './overlayState.ts'

export const historyNamespace = '__rachelPortfolio'
export type Destination = 'home' | 'paintings' | 'sketches' | 'all-works' | 'bio'
export type ReturnFocus = { kind: 'artwork'; id: string } | { kind: 'collection' | 'about' }
export type PortfolioEntry = {
  version: 1; key: string; position: string; overlay: OverlayState
  focus?: ReturnFocus; returnKey?: string; overlayReturnKey?: string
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
  if (candidate.overlayReturnKey !== undefined && typeof candidate.overlayReturnKey !== 'string') return null
  return candidate as PortfolioEntry
}

export function artworkUrl(href: string, artworkId?: string) {
  const url = new URL(href)
  if (artworkId) url.searchParams.set('artwork', artworkId)
  else url.searchParams.delete('artwork')
  return `${url.pathname}${url.search}${url.hash}`
}

export function bookDestination(position: string) {
  return pages.find((page) => page.id === position)?.section ?? 'home'
}

export function entryDestination(entry: Pick<PortfolioEntry, 'position' | 'overlay'>): Destination {
  if (entry.overlay.view === 'about') return 'bio'
  if (entry.overlay.view === 'collection' || entry.overlay.view === 'detail' && entry.overlay.returnTo.view === 'collection') return 'all-works'
  return bookDestination(entry.position)
}

/** Change only owned parameters; the actual pathname retains the host's base.
 * Explicit view=home distinguishes shared featured-viewer links from legacy
 * artwork-only links, which keep their original primary-section semantics. */
export function portfolioUrl(href: string, entry: Pick<PortfolioEntry, 'position' | 'overlay'>) {
  const url = new URL(href), destination = entryDestination(entry)
  if (destination === 'home' && entry.overlay.view !== 'detail') url.searchParams.delete('view')
  else url.searchParams.set('view', destination)
  return artworkUrl(url.href, entry.overlay.view === 'detail' ? entry.overlay.artworkId : undefined)
}

/** Direct links have a local close destination without inserting a fake Back
 * entry. Internally opened links retain their serialized origin across refresh. */
export function readPortfolioEntry(href: string, state: unknown, key: string, restoringHistory = false): PortfolioEntry {
  const url = new URL(href), id = url.searchParams.get('artwork')
  const view = url.searchParams.get('view')
  const home: PortfolioEntry = { version: 1, key, position: 'welcome', overlay: { view: 'closed' } }
  if (view !== null && !['home', 'paintings', 'sketches', 'all-works', 'bio'].includes(view)) return home
  const stored = storedEntry(state)
  const matches = stored !== null && (view === null || entryDestination(stored) === view)
  if (id && artworkIds.has(id) && view !== 'bio') {
    if (matches && stored.overlay.view === 'detail' && stored.overlay.artworkId === id) return stored
    const primary = primaryIds.has(id), featured = view === 'home' && (featuredArtworkIds as readonly string[]).includes(id)
    const collection = view === 'all-works' || !primary
    return {
      version: 1, key, position: collection || featured ? 'welcome' : id,
      focus: collection ? { kind: 'collection' } : { kind: 'artwork', id },
      overlay: {
        view: 'detail', artworkId: id,
        order: collection ? collectionResults(artworks, defaultFilters).map((artwork) => artwork.id) : featured ? featuredArtworkIds : sectionOrder(artworks, id),
        returnTo: collection ? { view: 'collection', context: { filters: { ...defaultFilters }, scrollTop: 0, focusArtworkId: id, revealArtwork: true } } : { view: 'book' },
      },
    }
  }
  if (!url.searchParams.has('artwork') && matches && stored.overlay.view !== 'detail') {
    if (view !== null || restoringHistory || stored.overlay.view === 'closed') return stored
    // Migrate old entries whose overlay was never represented in the URL.
    return { ...stored, overlay: { view: 'closed' }, returnKey: undefined, overlayReturnKey: undefined }
  }
  if (view === 'bio') return { ...home, overlay: { view: 'about' }, focus: { kind: 'about' } }
  if (view === 'all-works') return { ...home, overlay: { view: 'collection', context: { filters: { ...defaultFilters }, scrollTop: 0 } }, focus: { kind: 'collection' } }
  return { ...home, position: pages.find((page) => page.section === (view ?? 'home'))?.id ?? home.position }
}

export function baseBeforeDetail(entry: PortfolioEntry, detail: Extract<OverlayState, { view: 'detail' }>): PortfolioEntry {
  return { ...entry, returnKey: undefined, overlay: detail.returnTo.view === 'collection' ? { view: 'collection', context: detail.returnTo.context } : { view: 'closed' } }
}
