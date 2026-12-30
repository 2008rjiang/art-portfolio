import { useLayoutEffect, useRef } from 'react'

type ProgressSpread = { id: string; label: string }

export function BookProgress({ spreads, currentIndex, locked, onSelect }: {
  spreads: readonly ProgressSpread[]
  currentIndex: number
  locked: boolean
  onSelect: (spreadId: string) => void
}) {
  const strip = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const container = strip.current
    const current = container?.querySelector<HTMLElement>('[aria-current="step"]')
    if (!container || !current) return
    // Scroll this bounded strip only; never move the notebook/document.
    const area = container.getBoundingClientRect()
    const segment = current.getBoundingClientRect()
    if (segment.left < area.left) container.scrollLeft -= area.left - segment.left
    else if (segment.right > area.right) container.scrollLeft += segment.right - area.right
  }, [currentIndex, spreads.length])

  return <div className="book-progress">
    <span className="page-counter">Spread {currentIndex + 1} of {spreads.length}</span>
    <div className="progress-segments" ref={strip} role="group" aria-label="Notebook spreads">
      {spreads.map((spread, index) => <button
        key={spread.id}
        type="button"
        className="progress-segment"
        aria-label={`Go to spread ${index + 1} of ${spreads.length}: ${spread.label}`}
        aria-current={index === currentIndex ? 'step' : undefined}
        aria-controls="book-pages"
        disabled={locked}
        onClick={() => onSelect(spread.id)}
      />)}
    </div>
  </div>
}
