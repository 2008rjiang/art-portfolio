import type { BookPagePlan, BookSection } from '../../data/bookLayout'
import type { ReadingMode } from '../../lib/bookState'
import { BookPage } from './BookPage'

// Milestone 1: plain HTML rendering. Future page-turn lifecycle belongs here;
// page content and navigation data stay independent of a particular engine.
export function BookEngine({ pages, mode, onSelect }: { pages: readonly BookPagePlan[]; mode: ReadingMode; onSelect: (section: BookSection) => void }) {
  return <div className={`book-frame reading-${mode}`} id="book-pages">
    <div className="book-pages">
      {pages.map((page, index) => <BookPage key={page.id} plan={page} side={index} onSelect={onSelect} />)}
    </div>
    <span className="book-binding" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
    <span className="book-ribbon" aria-hidden="true" />
  </div>
}
