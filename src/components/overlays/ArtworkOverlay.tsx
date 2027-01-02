import { useLayoutEffect, useRef } from 'react'
import type { Dispatch, RefObject } from 'react'
import type { OverlayAction, OverlayState } from '../../lib/overlayState'
import { CollectionPanel } from './CollectionPanel'
import { ArtworkViewer } from './ArtworkViewer'
import { AboutPanel } from './AboutPanel'

export function ArtworkOverlay({ state, dispatch, returnFocus }: { state: OverlayState; dispatch: Dispatch<OverlayAction>; returnFocus: RefObject<HTMLElement | null> }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const wasOpen = useRef(false)
  const open = state.view !== 'closed'
  const collection = state.view === 'collection' ? state.context : state.view === 'detail' && state.returnTo.view === 'collection' ? state.returnTo.context : null

  useLayoutEffect(() => {
    const dialog = dialogRef.current!
    if (!open) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    const x = window.scrollX, y = window.scrollY
    root.style.overflow = 'hidden'
    if (!dialog.open) dialog.showModal()
    // Chrome may initially focus an overflowing paper section. Start on its
    // intended control instead, including long mobile About profiles.
    dialog.querySelector<HTMLElement>('section:not([hidden]) [data-dialog-focus]')?.focus({ preventScroll: true })
    wasOpen.current = true
    return () => {
      if (dialog.open) dialog.close()
      root.style.overflow = previousOverflow
      window.scrollTo(x, y)
    }
  }, [open])

  useLayoutEffect(() => {
    if (state.view !== 'about' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const panel = dialogRef.current!.querySelector<HTMLElement>('.about-panel')!
    if (typeof panel.animate !== 'function') return
    const source = returnFocus.current?.getBoundingClientRect()
    const destination = panel.getBoundingClientRect()
    const animation = panel.animate([
      { transform: source ? `translate(${source.x + source.width / 2 - destination.x - destination.width / 2}px, ${source.y + source.height / 2 - destination.y - destination.height / 2}px) scale(${Math.max(.2, source.width / destination.width)})` : 'translateY(16px) scale(.95)', opacity: .4 },
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    ], { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' })
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const stop = () => { if (preference.matches) animation.finish() }
    preference.addEventListener('change', stop)
    return () => { preference.removeEventListener('change', stop); animation.cancel() }
  }, [state.view, returnFocus])

  useLayoutEffect(() => {
    const dialog = dialogRef.current!
    if (state.view === 'closed') {
      if (wasOpen.current) {
        wasOpen.current = false
        const target = returnFocus.current?.isConnected ? returnFocus.current : document.getElementById('book-pages')
        target?.focus({ preventScroll: true })
      }
    } else if (state.view === 'collection' && state.context.focusArtworkId) {
      // CollectionPanel restores its exact entry and scroll after becoming visible.
    } else {
      // Do not steal focus on previous/next inside the same artwork viewer.
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog || document.activeElement?.closest('[hidden]')) {
        dialog.querySelector<HTMLElement>('section:not([hidden]) [data-dialog-focus]')?.focus({ preventScroll: true })
      }
    }
  }, [state, returnFocus])

  return <dialog className={`portfolio-dialog${state.view === 'about' ? ' about-dialog' : ''}`} ref={dialogRef} aria-labelledby={state.view === 'about' ? 'about-title' : state.view === 'detail' ? 'viewer-title' : 'collection-title'} onClick={(event) => {
    if (state.view === 'about' && event.target === event.currentTarget) dispatch({ type: 'close' })
  }} onCancel={(event) => { event.preventDefault(); dispatch({ type: 'close' }) }} onKeyDown={(event) => {
    if (event.key !== 'Tab') return
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], select, input, textarea, [tabindex="0"]')).filter((element) => !element.closest('[hidden]') && element.getClientRects().length > 0)
    const first = controls[0], last = controls.at(-1)
    if (!first || !last) { event.preventDefault(); return }
    if (event.shiftKey && (document.activeElement === first || document.activeElement === event.currentTarget)) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && (document.activeElement === last || document.activeElement === event.currentTarget)) { event.preventDefault(); first.focus() }
  }}>
    {collection && <CollectionPanel context={collection} active={state.view === 'collection'} dispatch={dispatch} />}
    {state.view === 'detail' && <ArtworkViewer state={state} dispatch={dispatch} />}
    {state.view === 'about' && <AboutPanel onClose={() => dispatch({ type: 'close' })} />}
  </dialog>
}
