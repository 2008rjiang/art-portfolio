import { useEffect, useState } from 'react'
import type { BookSection, PageId } from './data/bookLayout'
import { getBookView, navigate } from './lib/bookState'
import type { NavigationAction } from './lib/bookState'
import { useReadingMode } from './hooks/useReadingMode'
import { BookEngine } from './components/book/BookEngine'
import { BookTabs } from './components/book/BookTabs'
import { DeskScene } from './components/DeskScene'
import { site } from './data/site'

export default function App() {
  const [position, setPosition] = useState<PageId>('welcome')
  const mode = useReadingMode()
  const view = getBookView(position, mode)
  const dispatch = (action: NavigationAction) => setPosition((current) => navigate(current, action))
  const selectSection = (section: BookSection) => dispatch({ type: 'section', section })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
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
      setPosition((current) => navigate(current, action))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode])

  return <DeskScene>
    <a className="skip-link" href="#sketchbook">Skip to sketchbook</a>
    <header className="desk-header">
      <span className="desk-label">RJ <span aria-hidden="true">/</span> A LITTLE SKETCHBOOK</span>
      <nav aria-label="Main navigation"><button className="home-link" aria-current={view.section === 'home' ? 'page' : undefined} onClick={() => selectSection('home')}>Home</button></nav>
    </header>
    <main className="book-area" id="sketchbook" tabIndex={-1} aria-label={`${site.name}’s art portfolio`}>
      <div className="book-shell" data-position={position} data-reading-mode={mode}>
        <BookEngine pages={view.pages} mode={mode} onSelect={selectSection} />
        <BookTabs section={view.section} onSelect={selectSection} />
      </div>
      <nav className="reading-controls" aria-label="Book navigation">
        <button className="arrow-button" aria-label="Previous page" aria-controls="book-pages" disabled={view.index === 0} onClick={() => dispatch({ type: 'step', direction: -1, mode })}><span aria-hidden="true">⟵</span></button>
        <span className="page-counter">{String(view.index + 1).padStart(2, '0')} <span>/</span> {String(view.count).padStart(2, '0')}</span>
        <span className="reading-hint">{mode === 'single' ? 'a little more, one page at a time' : 'take your time. turn a page.'}<span aria-hidden="true"> ⟶</span></span>
        <button className="arrow-button" aria-label="Next page" aria-controls="book-pages" disabled={view.index === view.count - 1} onClick={() => dispatch({ type: 'step', direction: 1, mode })}><span aria-hidden="true">⟶</span></button>
      </nav>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{view.label}. {mode === 'single' ? 'Page' : 'Spread'} {view.index + 1} of {view.count}.</p>
    </main>
    <footer className="desk-footer"><span>MADE OF LITTLE OBSERVATIONS</span><span>{site.isPrototype ? 'Prototype · sample artwork' : 'A sketchbook by Rachel Jiang'}</span></footer>
  </DeskScene>
}
