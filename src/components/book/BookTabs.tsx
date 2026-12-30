import type { BookSection } from '../../data/bookLayout'
import type { Section } from '../../data/artworks'

export function BookTabs({ section, onSelect }: { section: BookSection; onSelect: (section: Section) => void }) {
  return <nav className="book-tabs" aria-label="Artwork sections">
    {(['paintings', 'sketches'] as const).map((item, index) =>
      <button key={item} className={`book-tab book-tab-${index}`} aria-current={section === item ? 'page' : undefined} onClick={() => onSelect(item)}>
        {item === 'paintings' ? 'Paintings' : 'Sketches'}
      </button>,
    )}
  </nav>
}
