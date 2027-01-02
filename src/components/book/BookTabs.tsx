import type { BookSection } from '../../data/bookLayout'
import { sectionLabels } from '../../data/sections'

export function BookTabs({ section, onSelect }: { section: BookSection; onSelect: (section: BookSection) => void }) {
  return <nav className="book-tabs" aria-label="Notebook sections">
    {(['home', 'paintings', 'sketches'] as const).map((item, index) =>
      <button key={item} className={`book-tab book-tab-${index}`} aria-current={section === item ? 'page' : undefined} onClick={() => onSelect(item)}>
        {item === 'home' ? 'Home' : sectionLabels[item]}
      </button>,
    )}
  </nav>
}
