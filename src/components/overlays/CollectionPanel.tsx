import { useLayoutEffect, useRef } from 'react'
import type { Dispatch } from 'react'
import { artworks } from '../../data/artworks'
import { sectionLabels } from '../../data/sections'
import { collectionMedia, collectionResults, collectionYears, defaultFilters, updateCollectionFilters } from '../../lib/collection'
import type { CollectionFilters } from '../../lib/collection'
import type { CollectionContext, OverlayAction } from '../../lib/overlayState'
import { DisplayImage } from '../DisplayImage'

export function CollectionPanel({ context, active, dispatch }: { context: CollectionContext; active: boolean; dispatch: Dispatch<OverlayAction> }) {
  const scroller = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLUListElement>(null)
  const results = collectionResults(artworks, context.filters)
  const years = collectionYears(artworks)
  const media = collectionMedia(artworks, context.filters.section)
  const resultKey = results.map((artwork) => artwork.id).join('|')

  useLayoutEffect(() => {
    if (!active || !grid.current) return
    const list = grid.current
    // One-pixel grid rows let natural image ratios pack with the same gap in
    // every column, keeping source/keyboard/viewer order in the DOM unchanged.
    const measure = () => {
      const gap = parseFloat(getComputedStyle(list).getPropertyValue('--gallery-gap'))
      for (const item of Array.from(list.children) as HTMLElement[]) {
        const card = item.firstElementChild as HTMLElement
        if (card.offsetHeight) item.style.gridRowEnd = `span ${Math.ceil(card.getBoundingClientRect().height + gap)}`
      }
    }
    const observer = new ResizeObserver(measure)
    for (const item of Array.from(list.children)) observer.observe(item.firstElementChild!)
    measure()
    return () => observer.disconnect()
  }, [active, resultKey])

  useLayoutEffect(() => {
    if (active && scroller.current) {
      scroller.current.scrollTop = context.scrollTop
      const entry = Array.from(scroller.current.querySelectorAll<HTMLButtonElement>('[data-index-artwork]')).find((button) => button.dataset.indexArtwork === context.focusArtworkId)
      entry?.focus({ preventScroll: true })
      if (entry && context.revealArtwork) {
        scroller.current.scrollTop += entry.getBoundingClientRect().top - scroller.current.getBoundingClientRect().top
      }
    }
  }, [active, context])

  const filter = (update: Partial<CollectionFilters>) => dispatch({ type: 'filter', filters: updateCollectionFilters(artworks, context.filters, update) })
  return <section className="collection-panel overlay-paper" hidden={!active} aria-labelledby="collection-title">
    <header className="overlay-header">
      <div className="overlay-heading"><h2 id="collection-title">All works</h2></div>
      <button type="button" className="paper-control" data-dialog-focus onClick={() => dispatch({ type: 'close' })}>Back to book <span aria-hidden="true">×</span></button>
    </header>
    <div className="collection-toolbar">
      <div className="collection-filters" role="group" aria-label="Filter artworks by section">
        {(['all', 'paintings', 'sketches'] as const).map((section) => <button type="button" key={section} aria-pressed={context.filters.section === section} onClick={() => filter({ section })}>{section === 'all' ? 'All' : sectionLabels[section]}</button>)}
      </div>
      <div className="collection-selects">
      <label className="collection-select">Medium <select value={context.filters.medium} onChange={(event) => filter({ medium: event.target.value as CollectionFilters['medium'] })}>
        <option value="all">All</option>
        {media.map((medium) => <option key={medium.value} value={medium.value}>{medium.label}</option>)}
      </select></label>
      <label className="collection-select">Year <select value={context.filters.year} onChange={(event) => filter({ year: event.target.value === 'all' || event.target.value === 'undated' ? event.target.value : Number(event.target.value) })}>
        <option value="all">All years</option>
        {years.map((year) => <option key={year} value={year}>{year}</option>)}
        {artworks.some((item) => item.year === null) && <option value="undated">Undated</option>}
      </select></label>
      <label className="collection-select">Order <select value={context.filters.order} onChange={(event) => filter({ order: event.target.value as CollectionFilters['order'] })}>
        <option value="featured">Featured first</option>
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
      </select></label>
      <button type="button" className="reset-filters" onClick={() => dispatch({ type: 'filter', filters: { ...defaultFilters } })}>Reset filters</button>
      </div>
    </div>
    <div className="collection-scroll" ref={scroller} tabIndex={0} aria-label="Artwork collection">
      {results.length ? <ul className="collection-grid" ref={grid}>
        {results.map((artwork) => <li key={artwork.id}>
          <button type="button" className="collection-entry" data-index-artwork={artwork.id} aria-haspopup="dialog" aria-label={`View ${artwork.title}`} onClick={() => dispatch({ type: 'open-index-artwork', artworkId: artwork.id, order: results.map((item) => item.id), scrollTop: scroller.current?.scrollTop ?? 0 })}>
            <span className="collection-image"><DisplayImage src={artwork.image} title={artwork.title} alt={artwork.alt} width={artwork.width} height={artwork.height} loading="lazy" /></span>
            <span className="collection-caption"><strong>{artwork.title}</strong>{artwork.year !== null && <span className="collection-year">{artwork.year}</span>}</span>
            {artwork.isSample && <small>Development sample</small>}
          </button>
        </li>)}
      </ul> : <div className="collection-empty" role="status"><p>No works match these filters.</p><button type="button" className="paper-control" onClick={() => dispatch({ type: 'filter', filters: defaultFilters })}>Show all works</button></div>}
    </div>
    <footer className="collection-footer"><span role="status">{results.length} {results.length === 1 ? 'work' : 'works'}</span></footer>
  </section>
}
