import { useCallback, useEffect, useRef, useState } from 'react'
import type { BookSection } from './data/bookLayout'
import { spreads } from './data/bookLayout'
import { getBookView } from './lib/bookState'
import type { NavigationAction } from './lib/bookState'
import { useReadingMode } from './hooks/useReadingMode'
import { BookEngine } from './components/book/BookEngine'
import type { BookEngineHandle } from './components/book/BookEngine'
import { BookTabs } from './components/book/BookTabs'
import { BookProgress } from './components/book/BookProgress'
import { DeskScene } from './components/DeskScene'
import { site } from './data/site'
import { artworks } from './data/artworks'
import { sectionOrder } from './lib/collection'
import { featuredArtworkIds } from './data/editorial'
import { useArtworkHistory } from './hooks/useArtworkHistory'
import { ArtworkActions } from './components/ArtworkActions'
import { ArtworkOverlay } from './components/overlays/ArtworkOverlay'
import { AboutActions } from './components/AboutActions'

export default function App() {
  const [busy, setBusy] = useState(false)
  const engine = useRef<BookEngineHandle>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const cancelTurn = useCallback(() => engine.current?.cancelPendingTurn(), [])
  const { position, setPosition, overlay, dispatch: overlayDispatch } = useArtworkHistory(returnFocus, cancelTurn)
  const overlayOpen = overlay.view !== 'closed'
  const mode = useReadingMode()
  const view = getBookView(position, mode)
  const dispatch = useCallback((action: NavigationAction) => engine.current?.request(action), [])
  const selectSection = useCallback((section: BookSection) => dispatch({ type: 'section', section }), [dispatch])
  const openBookArtwork = useCallback((id: string, opener: HTMLButtonElement, source: 'featured' | 'book') => {
    returnFocus.current = opener
    engine.current?.cancelPendingTurn()
    overlayDispatch({ type: 'open-book-artwork', artworkId: id, order: source === 'featured' ? featuredArtworkIds : sectionOrder(artworks, id) }, { kind: 'artwork', id })
  }, [overlayDispatch])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (overlayOpen) return
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return
      const target = event.target
      if (target instanceof Element && target.closest('a, button, input, textarea, select, [contenteditable="true"], [data-no-navigation]')) return
      if (window.getSelection()?.toString()) return
      let action: NavigationAction
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        action = { type: 'step', direction: event.key === 'ArrowLeft' ? -1 : 1, mode }
      } else if (event.key === 'Home' || event.key === 'End') {
        action = { type: 'edge', edge: event.key === 'Home' ? 'first' : 'last', mode }
      } else return
      event.preventDefault()
      dispatch(action)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode, dispatch, overlayOpen])

  return <AboutActions.Provider value={(opener) => {
    returnFocus.current = opener
    engine.current?.cancelPendingTurn()
    overlayDispatch({ type: 'about' }, { kind: 'about' })
  }}><ArtworkActions.Provider value={openBookArtwork}><DeskScene inactive={overlayOpen}>
    <a className="skip-link" href="#sketchbook">Skip to sketchbook</a>
    <header className="desk-header">
      <span className="desk-label">RJ <span aria-hidden="true">/</span> SELECTED ARTWORK</span>
      <nav className="top-navigation" aria-label="Main navigation">
        <button className="home-link" data-all-works-trigger aria-haspopup="dialog" onClick={(event) => {
          returnFocus.current = event.currentTarget
          engine.current?.cancelPendingTurn()
          overlayDispatch({ type: 'collection' }, { kind: 'collection' })
        }}>All works</button>
      </nav>
    </header>
    <main className="book-area" id="sketchbook" tabIndex={-1} aria-label={`${site.name}’s art portfolio`}>
      <div className="book-stage">
        <div className="book-shell" data-position={position} data-reading-mode={mode}>
          <BookEngine ref={engine} position={position} mode={mode} onConfirm={setPosition} onBusyChange={setBusy} onSelect={selectSection} paused={overlayOpen} />
          <BookTabs section={view.section} onSelect={selectSection} />
        </div>
      </div>
      <nav className="reading-controls" aria-label="Book navigation">
        <button className="arrow-button" aria-label="Previous page" aria-controls="book-pages" disabled={busy || view.index === 0} onClick={() => dispatch({ type: 'step', direction: -1, mode })}><span aria-hidden="true">⟵</span></button>
        {mode === 'spread'
          ? <BookProgress spreads={spreads} currentIndex={view.index} locked={busy} onSelect={(spreadId) => dispatch({ type: 'spread', spreadId })} />
          : <span className="page-counter">{String(view.index + 1).padStart(2, '0')} <span>/</span> {String(view.count).padStart(2, '0')}</span>}
        <button className="arrow-button" aria-label="Next page" aria-controls="book-pages" disabled={busy || view.index === view.count - 1} onClick={() => dispatch({ type: 'step', direction: 1, mode })}><span aria-hidden="true">⟶</span></button>
        <span className="reading-hint">Scroll sideways or use the arrows.</span>
      </nav>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{view.label}. {mode === 'single' ? 'Page' : 'Spread'} {view.index + 1} of {view.count}.</p>
    </main>
    <footer className="desk-footer"><span>MADE OF LITTLE OBSERVATIONS</span></footer>
  </DeskScene><ArtworkOverlay state={overlay} dispatch={overlayDispatch} returnFocus={returnFocus} /></ArtworkActions.Provider></AboutActions.Provider>
}
