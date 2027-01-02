import type { CSSProperties } from 'react'

type ProgressSpread = { id: string; label: string }

export function BookProgress({ spreads, currentIndex, locked, onSelect }: {
  spreads: readonly ProgressSpread[]
  currentIndex: number
  locked: boolean
  onSelect: (spreadId: string) => void
}) {
  return <div className="book-progress" style={{ '--spread-count': spreads.length } as CSSProperties}>
    <span className="page-counter">Spread {currentIndex + 1} of {spreads.length}</span>
    <div className="progress-segments" role="group" aria-label="Notebook spreads">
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
