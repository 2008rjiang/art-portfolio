import type { BookSection } from '../../data/bookLayout'
import { sectionLabels } from '../../data/sections'

export function BookTabs({ section, onSelect, collectionOpen, onOpenCollection }: { section: BookSection; onSelect: (section: BookSection) => void; collectionOpen: boolean; onOpenCollection: (opener: HTMLButtonElement) => void }) {
  return <nav className="book-tabs" aria-label="Notebook sections">
    {(['home', 'paintings', 'sketches'] as const).map((item, index) =>
      <button type="button" key={item} className={`book-tab book-tab-${index}`} aria-current={!collectionOpen && section === item ? 'page' : undefined} onClick={() => onSelect(item)}>
        <span className="book-tab-root" aria-hidden="true" />
        <span className="book-tab-label">{item === 'home' ? 'Home' : sectionLabels[item]}</span>
      </button>,
    )}
    <button type="button" className="book-tab book-tab-3" data-all-works-trigger aria-current={collectionOpen ? 'page' : undefined} aria-haspopup="dialog" aria-expanded={collectionOpen} onClick={(event) => onOpenCollection(event.currentTarget)}>
      <span className="book-tab-root" aria-hidden="true" />
      <span className="book-tab-label">All Works</span>
    </button>
  </nav>
}
