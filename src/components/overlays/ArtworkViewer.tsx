import { useLayoutEffect, useRef, useState } from 'react'
import type { Dispatch } from 'react'
import { getArtwork } from '../../data/artworks'
import type { Artwork } from '../../data/artworks'
import { sectionLabels } from '../../data/sections'
import { fitImage } from '../../lib/imageFit'
import type { OverlayAction, OverlayState } from '../../lib/overlayState'

function ZoomImage({ artwork }: { artwork: Artwork }) {
  const viewport = useRef<HTMLDivElement>(null)
  const [bounds, setBounds] = useState({ width: 0, height: 0 })
  const [zoom, setZoom] = useState(1)
  const fitted = fitImage(artwork.width, artwork.height, Math.max(0, bounds.width - 12), Math.max(0, bounds.height - 12))

  useLayoutEffect(() => {
    const element = viewport.current!
    const observer = new ResizeObserver(() => {
      const width = element.clientWidth, height = element.clientHeight
      setBounds((previous) => previous.width === width && previous.height === height ? previous : { width, height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => { if (zoom === 1) viewport.current?.scrollTo(0, 0) }, [zoom, bounds])

  return <div className="viewer-image-area">
    <div className="zoom-viewport" ref={viewport} tabIndex={0} aria-label={`Artwork image, ${zoom === 1 ? 'fitted' : `${zoom * 100}% zoom`}. Scroll to inspect when zoomed.`} data-zoom={zoom}>
      <div className="zoom-canvas" style={{ width: `max(100%, ${fitted.width * zoom + 12}px)`, height: `max(100%, ${fitted.height * zoom + 12}px)` }}>
        <img className="viewer-image" src={artwork.image} alt={artwork.alt} width={artwork.width} height={artwork.height} style={{ width: fitted.width * zoom, height: fitted.height * zoom }} draggable={false} />
      </div>
    </div>
    <div className="zoom-controls" role="group" aria-label="Artwork zoom">
      <button type="button" className="paper-control" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom((value) => Math.max(1, value - .5))}>−</button>
      <span aria-live="polite">{zoom === 1 ? 'Fit' : `${zoom * 100}%`}</span>
      <button type="button" className="paper-control" aria-label="Zoom in" disabled={zoom >= 3} onClick={() => setZoom((value) => Math.min(3, value + .5))}>+</button>
      <button type="button" className="paper-control" disabled={zoom === 1} onClick={() => setZoom(1)}>Fit image</button>
    </div>
  </div>
}

export function ArtworkViewer({ state, dispatch }: { state: Extract<OverlayState, { view: 'detail' }>; dispatch: Dispatch<OverlayAction> }) {
  const artwork = getArtwork(state.artworkId)
  const index = state.order.indexOf(state.artworkId)
  const metadata = [['Medium', artwork.medium], ['Size', artwork.size], ['Year', artwork.year]] as const
  const extended = Boolean(artwork.note?.trim() || artwork.processImages?.length)
  const fromCollection = state.returnTo.view === 'collection'
  return <section className="artwork-viewer overlay-paper" aria-labelledby="viewer-title">
    <header className="viewer-header">
      <button type="button" className="text-control" onClick={() => dispatch({ type: fromCollection ? 'close' : 'back-to-book' })}>⟵ {fromCollection ? 'Back to All Works' : 'Back to book'}</button>
      <button type="button" className="close-control" data-dialog-focus aria-label={state.returnTo.view === 'collection' ? 'Close artwork and return to All works' : 'Close artwork'} onClick={() => dispatch({ type: 'close' })}>×</button>
    </header>
    <div className={`viewer-body viewer-${extended ? 'extended' : 'compact'}`}>
      <ZoomImage key={artwork.id} artwork={artwork} />
      <aside className="viewer-information">
        <div className="viewer-description">
          <p className="viewer-section">{sectionLabels[artwork.section]}</p>
          <h2 id="viewer-title">{artwork.title}</h2>
          {artwork.isSample && <p>Development sample</p>}
          <dl className="artwork-metadata">{metadata.flatMap(([label, value]) => value === null ? [] : [<div key={label}><dt>{label}</dt><dd>{value}</dd></div>])}</dl>
          {artwork.note && <p className="artwork-note paper-note">{artwork.note}</p>}
          {artwork.processImages?.map((process) => <figure className="process-image" key={process.image}><img src={process.image} alt={process.alt} width={process.width} height={process.height} loading="lazy" /></figure>)}
        </div>
        <nav className="artwork-navigation" aria-label="Artwork navigation">
          <button type="button" className="text-control" aria-label="Previous artwork" disabled={index <= 0} onClick={() => dispatch({ type: 'step', direction: -1 })}>⟵ Previous</button>
          <span>{String(index + 1).padStart(2, '0')} / {String(state.order.length).padStart(2, '0')}</span>
          <button type="button" className="text-control" aria-label="Next artwork" disabled={index === state.order.length - 1} onClick={() => dispatch({ type: 'step', direction: 1 })}>Next ⟶</button>
        </nav>
        <p className="sr-only" role="status" aria-live="polite">{artwork.title}. Artwork {index + 1} of {state.order.length}.</p>
      </aside>
    </div>
  </section>
}
