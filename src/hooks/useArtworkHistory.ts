import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { baseBeforeDetail, bookDestination, historyNamespace, portfolioUrl, readPortfolioEntry } from '../lib/artworkHistory'
import type { PortfolioEntry, ReturnFocus } from '../lib/artworkHistory'
import { overlayReducer } from '../lib/overlayState'
import type { OverlayAction } from '../lib/overlayState'

function writeEntry(entry: PortfolioEntry, method: 'pushState' | 'replaceState') {
  const existing = window.history.state
  window.history[method]({ ...(typeof existing === 'object' && existing !== null ? existing : {}), [historyNamespace]: entry }, '',
    portfolioUrl(window.location.href, entry))
}

function focusTarget(target?: ReturnFocus): HTMLElement | null {
  if (target?.kind === 'artwork') return Array.from(document.querySelectorAll<HTMLButtonElement>('.book-surface [data-book-artwork]')).find((button) => button.dataset.artworkId === target.id) ?? document.getElementById('book-pages')
  if (target?.kind === 'collection') return document.querySelector('[data-all-works-trigger]')
  if (target?.kind === 'about') return document.querySelector('.about-card')
  return document.getElementById('book-pages')
}

/** Destination changes push; page/collection refinements and viewer steps
 * replace. The existing overlay reducer still owns content transitions. */
const entryKey = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

export function useArtworkHistory(returnFocusRef: RefObject<HTMLElement | null>, cancelTurn: () => void) {
  const [entry, setEntry] = useState(() => readPortfolioEntry(window.location.href, window.history.state, entryKey()))
  const current = useRef(entry)
  const currentUrl = useRef(window.location.href)
  const pendingBack = useRef(false)
  const pendingDestination = useRef<Pick<PortfolioEntry, 'position' | 'overlay' | 'focus' | 'overlayReturnKey'> | null>(null)
  const commit = useCallback((next: PortfolioEntry, method?: 'pushState' | 'replaceState') => {
    current.current = next
    returnFocusRef.current = focusTarget(next.focus)
    if (method) writeEntry(next, method)
    currentUrl.current = window.location.href
    setEntry(next)
  }, [returnFocusRef])

  useLayoutEffect(() => {
    writeEntry(current.current, 'replaceState')
    currentUrl.current = window.location.href
    const pop = () => {
      const destination = pendingDestination.current
      pendingDestination.current = null
      pendingBack.current = false
      cancelTurn()
      const before = new URL(currentUrl.current), after = new URL(window.location.href)
      const state = window.history.state
      const newHash = before.pathname === after.pathname && before.search === after.search && before.hash !== after.hash
        && !(typeof state === 'object' && state !== null && state[historyNamespace])
      let next = newHash ? { ...current.current, key: entryKey() } : readPortfolioEntry(window.location.href, state, entryKey(), true)
      // Browser Back restores the entry as visited. Explicit dismissal honors
      // its visible destination even if that base entry changed before Forward.
      if (destination) next = { ...next, ...destination, returnKey: undefined }
      commit(next, 'replaceState')
    }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [cancelTurn, commit])

  const dispatch = useCallback((action: OverlayAction, focus?: ReturnFocus) => {
    if (pendingBack.current) return
    const previous = current.current
    if (action.type === 'about' && previous.overlay.view === 'about' || action.type === 'collection' && previous.overlay.view === 'collection') return
    const overlay = overlayReducer(previous.overlay, action)
    if (overlay === previous.overlay) return
    const next = { ...previous, overlay, focus: focus ?? previous.focus }
    if (overlay.view === 'detail' && previous.overlay.view !== 'detail') {
      const base = baseBeforeDetail(next, overlay)
      writeEntry(base, 'replaceState')
      commit({ ...next, key: entryKey(), returnKey: base.key }, 'pushState')
    } else if (action.type === 'about' || action.type === 'collection') {
      writeEntry({ ...previous, focus: next.focus }, 'replaceState')
      commit({ ...next, key: entryKey(), returnKey: undefined, overlayReturnKey: previous.overlay.view === 'closed' ? previous.key : previous.overlayReturnKey }, 'pushState')
    } else if (previous.overlay.view !== 'closed' && (overlay.view === 'closed' || previous.overlay.view === 'detail' && overlay.view === 'collection')) {
      const returnKey = previous.overlay.view === 'detail' ? previous.returnKey : previous.overlayReturnKey
      const destination = { position: previous.position, overlay, focus: previous.focus, overlayReturnKey: overlay.view === 'closed' ? undefined : previous.overlayReturnKey }
      if (returnKey && window.history.length > 1 && !(action.type === 'back-to-book' && previous.overlay.view === 'detail' && previous.overlay.returnTo.view === 'collection')) {
        pendingBack.current = true
        pendingDestination.current = destination
        window.history.back()
      } else commit({ ...next, ...destination, returnKey: undefined }, 'replaceState')
    } else commit(next, 'replaceState')
  }, [commit])

  const setPosition = useCallback((position: string) => {
    const previous = current.current
    if (pendingBack.current || previous.position === position) return
    const changesSection = bookDestination(previous.position) !== bookDestination(position)
    commit({ ...previous, position, key: changesSection ? entryKey() : previous.key }, changesSection ? 'pushState' : 'replaceState')
  }, [commit])

  return { position: entry.position, overlay: entry.overlay, dispatch, setPosition }
}
