import { useContext } from 'react'
import { getArtwork } from '../data/artworks'
import { ArtworkActions } from './ArtworkActions'

export function Artwork({ id, className = '', preview = false }: { id: string; className?: string; preview?: boolean }) {
  const artwork = getArtwork(id)
  const open = useContext(ArtworkActions)
  return (
    <figure className={`artwork ${preview ? 'artwork-preview' : ''} ${className}`}>
      <div className="artwork-mat">
        <button type="button" className="artwork-open" data-book-artwork data-artwork-id={id} aria-haspopup="dialog" aria-label={`View ${artwork.title}`} onClick={(event) => {
          if (!window.getSelection()?.toString()) open?.(id, event.currentTarget)
        }}>
          <img src={artwork.image} alt={artwork.alt} width={artwork.width} height={artwork.height} draggable={false} />
        </button>
      </div>
      {!preview && <figcaption>
        <span className="artwork-title">{artwork.title}</span>
        {!artwork.isSample && <span className="artwork-meta">{[artwork.medium, artwork.size, artwork.year].filter(Boolean).join(' · ')}</span>}
      </figcaption>}
    </figure>
  )
}
