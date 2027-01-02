import { useContext, useLayoutEffect, useRef } from 'react'
import { getArtwork } from '../data/artworks'
import { ArtworkActions } from './ArtworkActions'
import { fitImage } from '../lib/imageFit'
import { displayAsset } from '../lib/displayAsset'
import { DisplayImage } from './DisplayImage'

export function Artwork({ id, className = '', preview = false }: { id: string; className?: string; preview?: boolean }) {
  const artwork = getArtwork(id)
  const { width, height } = displayAsset(artwork.image, artwork.width, artwork.height)
  const open = useContext(ArtworkActions)
  const figure = useRef<HTMLElement>(null)
  const mat = useRef<HTMLDivElement>(null)
  const caption = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const resize = () => {
      if (!figure.current || !mat.current || !button.current) return
      // Measure the untransformed caption-free slot, so turning faces retain
      // their proportions too. The modest mount follows the fitted image.
      const border = 8
      const fit = fitImage(width, height, figure.current.clientWidth - border, figure.current.clientHeight - (caption.current?.offsetHeight ?? 0) - border)
      button.current.style.width = `${fit.width + border}px`
      button.current.style.height = `${fit.height + border}px`
      mat.current.style.height = `${fit.height + border}px`
    }
    const observer = new ResizeObserver(resize)
    observer.observe(figure.current!)
    if (caption.current) observer.observe(caption.current)
    resize()
    return () => observer.disconnect()
  }, [width, height])
  return (
    <figure ref={figure} className={`artwork ${preview ? 'artwork-preview' : ''} ${className}`}>
      <div className="artwork-mat" ref={mat}>
        <button ref={button} type="button" className="artwork-open" data-book-artwork data-artwork-id={id} aria-haspopup="dialog" aria-label={`View ${artwork.title}`} onClick={(event) => {
          if (!window.getSelection()?.toString()) open?.(id, event.currentTarget, preview ? 'featured' : 'book')
        }}>
          <DisplayImage src={artwork.image} title={artwork.title} alt={artwork.alt} width={artwork.width} height={artwork.height} fill />
        </button>
      </div>
      {!preview && <figcaption ref={caption}>
        <span className="artwork-title">{artwork.title}</span>
        {!artwork.isSample && <span className="artwork-meta">{[artwork.medium, artwork.size, artwork.year].filter(Boolean).join(' · ')}</span>}
      </figcaption>}
    </figure>
  )
}
