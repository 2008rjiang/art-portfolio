import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { displayAsset } from '../lib/displayAsset'

export type ImageStatus = 'loading' | 'loaded' | 'error'
type Props = {
  src: string; alt: string; title: string; width: number; height: number
  loading?: 'lazy' | 'eager'; className?: string; fill?: boolean; style?: CSSProperties
  onStatusChange?: (status: ImageStatus) => void
}

export function DisplayImage(props: Props) {
  const asset = displayAsset(props.src, props.width, props.height)
  return <ImageRequest key={`${props.src}|${asset.src}`} {...props} asset={asset} />
}

function ImageRequest({ src: source, alt, title, loading, className, fill, style, onStatusChange, asset }: Props & { asset: ReturnType<typeof displayAsset> }) {
  const [status, setStatus] = useState<ImageStatus>(asset.src ? 'loading' : 'error')
  const image = useRef<HTMLImageElement>(null)
  const holder = useRef<HTMLSpanElement>(null)

  useEffect(() => { onStatusChange?.(status) }, [status, onStatusChange])
  useEffect(() => {
    if (status === 'error' && import.meta.env.DEV) console.warn('[art-image] Image unavailable', { source, display: asset.src ?? '(not prepared)' })
  }, [status, source, asset.src])
  useEffect(() => {
    if (status !== 'loading') return
    let timer: ReturnType<typeof setTimeout> | undefined
    const start = () => { timer ??= setTimeout(() => setStatus('error'), 30_000) }
    const element = image.current
    if (element?.complete) {
      setStatus(element.naturalWidth > 0 ? 'loaded' : 'error')
      return
    }
    // Native lazy images can wait offscreen indefinitely; start their deadline
    // only when visible, rather than declaring unrequested thumbnails broken.
    const observer = loading === 'lazy' ? new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { start(); observer?.disconnect() }
    }) : undefined
    if (observer && holder.current) observer.observe(holder.current)
    else start()
    return () => { clearTimeout(timer); observer?.disconnect() }
  }, [status, loading])

  return <span ref={holder} className={`asset-image${fill ? ' asset-image-fill' : ''}`} style={style} data-image-state={status}
    role={status === 'loaded' ? undefined : 'img'} aria-label={status === 'loaded' ? undefined : `${title}: ${status === 'error' ? 'image unavailable' : 'loading image'}`}>
    <img ref={image} className={className} src={asset.src} alt={alt} width={asset.width} height={asset.height} loading={loading} draggable={false}
      aria-hidden={status !== 'loaded' || undefined}
      onLoad={() => setStatus((previous) => previous === 'error' ? previous : 'loaded')}
      onError={() => setStatus('error')} />
    {status !== 'loaded' && <span className="asset-image-message" aria-hidden="true">{status === 'error' ? 'Image unavailable' : 'Loading image…'}</span>}
  </span>
}
