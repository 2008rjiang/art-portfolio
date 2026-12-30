import { getArtwork } from '../data/artworks'

export function Artwork({ id, className = '', preview = false }: { id: string; className?: string; preview?: boolean }) {
  const artwork = getArtwork(id)
  return (
    <figure className={`artwork ${className}`}>
      <div className="artwork-mat">
        <img src={artwork.image} alt={artwork.alt} width={artwork.width} height={artwork.height} draggable={false} />
      </div>
      {!preview && <figcaption>
        <span className="artwork-title">{artwork.title}</span>
        <span className="artwork-meta">{artwork.isSample ? 'Sample illustration' : [artwork.medium, artwork.size, artwork.year].filter(Boolean).join(' · ')}</span>
      </figcaption>}
    </figure>
  )
}
