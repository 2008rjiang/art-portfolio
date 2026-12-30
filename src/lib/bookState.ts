import { pages, phonePages, spreads } from '../data/bookLayout.ts'
import type { BookSection, PageId } from '../data/bookLayout.ts'

export type ReadingMode = 'spread' | 'single'
export type NavigationAction =
  | { type: 'step'; direction: -1 | 1; mode: ReadingMode }
  | { type: 'section'; section: BookSection }
  | { type: 'spread'; spreadId: string }
  | { type: 'edge'; edge: 'first' | 'last'; mode: ReadingMode }

export function getBookView(position: PageId, mode: ReadingMode) {
  const spread = spreads.find((item) => item.pages.some((page) => page.pageIds.includes(position)))!
  if (mode === 'single') {
    const index = phonePages.findIndex((page) => page.pageIds.includes(position))
    return { index, count: phonePages.length, pages: [phonePages[index]], section: spread.section, label: phonePages[index].heading ?? (position === 'welcome' ? 'Welcome' : 'Collected observations') }
  }
  return { index: spreads.indexOf(spread), count: spreads.length, pages: spread.pages, section: spread.section, label: spread.label }
}

export function navigate(position: PageId, action: NavigationAction): PageId {
  if (action.type === 'spread') {
    const spread = spreads.find((item) => item.id === action.spreadId)
    if (!spread || spread.pages.some((page) => page.pageIds.includes(position))) return position
    return spread.pages[0].pageIds[0]
  }
  if (action.type === 'section') {
    return pages.find((page) => page.section === action.section)?.id ?? position
  }
  const { index, count } = getBookView(position, action.mode)
  const next = action.type === 'edge'
    ? (action.edge === 'first' ? 0 : count - 1)
    : Math.max(0, Math.min(count - 1, index + action.direction))
  // Preserve the exact anchor when a request cannot move any further.
  if (next === index) return position
  return action.mode === 'single' ? phonePages[next].pageIds[0] : spreads[next].pages[0].pageIds[0]
}
