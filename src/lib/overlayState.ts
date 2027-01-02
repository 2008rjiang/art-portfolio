import type { CollectionFilters } from './collection.ts'
import { defaultFilters } from './collection.ts'

export type CollectionContext = { filters: CollectionFilters; scrollTop: number; focusArtworkId?: string; revealArtwork?: boolean }
type ReturnView = { view: 'book' } | { view: 'collection'; context: CollectionContext }
export type OverlayState =
  | { view: 'closed' }
  | { view: 'about' }
  | { view: 'collection'; context: CollectionContext }
  | { view: 'detail'; artworkId: string; order: readonly string[]; returnTo: ReturnView }
export type OverlayAction =
  | { type: 'about' }
  | { type: 'collection' }
  | { type: 'filter'; filters: CollectionFilters }
  | { type: 'open-book-artwork'; artworkId: string; order: readonly string[] }
  | { type: 'open-index-artwork'; artworkId: string; order: readonly string[]; scrollTop: number }
  | { type: 'step'; direction: -1 | 1 }
  | { type: 'close' }
  | { type: 'back-to-book' }

export function overlayReducer(state: OverlayState, action: OverlayAction): OverlayState {
  switch (action.type) {
    case 'about': return { view: 'about' }
    case 'collection': return { view: 'collection', context: { filters: { ...defaultFilters }, scrollTop: 0 } }
    case 'filter': return state.view === 'collection' ? { view: 'collection', context: { filters: action.filters, scrollTop: 0 } } : state
    case 'open-book-artwork': return action.order.includes(action.artworkId) ? { view: 'detail', artworkId: action.artworkId, order: action.order, returnTo: { view: 'book' } } : state
    case 'open-index-artwork': return state.view === 'collection' && action.order.includes(action.artworkId)
      ? { view: 'detail', artworkId: action.artworkId, order: action.order, returnTo: { view: 'collection', context: { ...state.context, ...(state.context.revealArtwork ? { revealArtwork: false } : {}), scrollTop: action.scrollTop, focusArtworkId: action.artworkId } } } : state
    case 'step': {
      if (state.view !== 'detail') return state
      const next = state.order.indexOf(state.artworkId) + action.direction
      return next >= 0 && next < state.order.length ? { ...state, artworkId: state.order[next] } : state
    }
    case 'close': return state.view === 'detail' && state.returnTo.view === 'collection' ? { view: 'collection', context: state.returnTo.context } : { view: 'closed' }
    case 'back-to-book': return { view: 'closed' }
  }
}
