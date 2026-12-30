import type { Section } from './artworks.ts'

export type BookSection = 'home' | Section
export type PageKind = 'welcome' | 'collage' | 'artwork'

// Atomic reading positions are shared between desktop spreads and phone pages.
export const pages = [
  { id: 'welcome', section: 'home', kind: 'welcome', artworkIds: [] },
  { id: 'collected', section: 'home', kind: 'collage', artworkIds: ['sample-botanical', 'sample-portrait', 'sample-lemons'] },
  { id: 'lake', section: 'paintings', kind: 'artwork', artworkIds: ['sample-lake'] },
  { id: 'lemons', section: 'paintings', kind: 'artwork', artworkIds: ['sample-lemons'] },
  { id: 'botanical', section: 'paintings', kind: 'artwork', artworkIds: ['sample-botanical'] },
  { id: 'portrait', section: 'sketches', kind: 'artwork', artworkIds: ['sample-portrait'] },
  { id: 'hands', section: 'sketches', kind: 'artwork', artworkIds: ['sample-hands'] },
  { id: 'street', section: 'sketches', kind: 'artwork', artworkIds: ['sample-street'] },
] as const

export type PageId = typeof pages[number]['id']
export type BookPagePlan = {
  id: string
  section: BookSection
  kind: PageKind | 'studies'
  pageIds: readonly PageId[]
  artworkIds: readonly string[]
  heading?: string
  headingStyle?: 'primary' | 'context'
  note?: string
}
export type Spread = { id: string; section: BookSection; label: string; pages: readonly BookPagePlan[] }

function composePage(id: PageId, heading?: string): BookPagePlan {
  const page = pages.find((item) => item.id === id)!
  return { ...page, pageIds: [id], heading }
}

export const spreads: readonly Spread[] = [
  {
    id: 'opening', section: 'home', label: 'Opening spread',
    pages: [
      composePage('welcome'),
      composePage('collected'),
    ],
  },
  {
    id: 'paintings', section: 'paintings', label: 'Paintings',
    pages: [
      { id: 'painting-studies', section: 'paintings', kind: 'studies', heading: 'Paintings', pageIds: ['lake', 'lemons'], artworkIds: ['sample-lake', 'sample-lemons'] },
      { ...composePage('botanical', 'Colour & light'), headingStyle: 'context', note: 'noticing the little things.' },
    ],
  },
  {
    id: 'sketches', section: 'sketches', label: 'Sketches & process',
    pages: [
      { ...composePage('portrait', 'Sketches'), note: 'a page for looking closer.' },
      { id: 'sketch-studies', section: 'sketches', kind: 'studies', heading: 'Studies & ideas', headingStyle: 'context', pageIds: ['hands', 'street'], artworkIds: ['sample-hands', 'sample-street'] },
    ],
  },
]

export const phonePages: readonly BookPagePlan[] = pages.map((page) => ({
  ...page,
  pageIds: [page.id],
  heading: page.section === 'paintings' ? 'Paintings' : page.section === 'sketches' ? 'Sketches' : undefined,
  note: page.id === 'botanical' ? 'noticing the little things.' : page.id === 'portrait' ? 'a page for looking closer.' : undefined,
}))
