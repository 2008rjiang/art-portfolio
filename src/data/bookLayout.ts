import type { Section } from './artworks.ts'

export type BookSection = 'home' | Section
export type PageKind = 'welcome' | 'collage' | 'artwork'

// Atomic reading positions are shared between desktop spreads and phone pages.
export const pages = [
  { id: 'welcome', section: 'home', kind: 'welcome', artworkIds: [] },
  { id: 'collected', section: 'home', kind: 'collage', artworkIds: ['fleeting-eternity', 'silver', 'masquerade'] },
  { id: 'oil-landscape-study', section: 'paintings', kind: 'artwork', artworkIds: ['oil-landscape-study'] },
  { id: 'masquerade', section: 'paintings', kind: 'artwork', artworkIds: ['masquerade'] },
  { id: 'fleeting-eternity', section: 'paintings', kind: 'artwork', artworkIds: ['fleeting-eternity'] },
  { id: 'abstract-acrylic-1', section: 'paintings', kind: 'artwork', artworkIds: ['abstract-acrylic-1'] },
  { id: 'abstract-acrylic-2', section: 'paintings', kind: 'artwork', artworkIds: ['abstract-acrylic-2'] },
  { id: 'colorful-abstract', section: 'paintings', kind: 'artwork', artworkIds: ['colorful-abstract'] },
  { id: 'oil-portrait-study', section: 'paintings', kind: 'artwork', artworkIds: ['oil-portrait-study'] },
  { id: 'the-color-of-laughter', section: 'paintings', kind: 'artwork', artworkIds: ['the-color-of-laughter'] },
  { id: 'self-portrait-in-gold', section: 'paintings', kind: 'artwork', artworkIds: ['self-portrait-in-gold'] },
  { id: 'silver', section: 'sketches', kind: 'artwork', artworkIds: ['silver'] },
  { id: 'sisters', section: 'sketches', kind: 'artwork', artworkIds: ['sisters'] },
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
  composition?: 'stack' | 'trio' | 'portraits' | 'tall-portraits'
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
      { id: 'painting-studies', section: 'paintings', kind: 'studies', heading: 'Paintings', composition: 'stack', pageIds: ['oil-landscape-study', 'masquerade'], artworkIds: ['oil-landscape-study', 'masquerade'] },
      { id: 'painting-colour-studies', section: 'paintings', kind: 'studies', heading: 'Paintings', headingStyle: 'context', composition: 'trio', pageIds: ['fleeting-eternity', 'abstract-acrylic-1', 'abstract-acrylic-2'], artworkIds: ['fleeting-eternity', 'abstract-acrylic-1', 'abstract-acrylic-2'] },
    ],
  },
  {
    id: 'paintings-portraits', section: 'paintings', label: 'Paintings — colour & portraits',
    pages: [
      { id: 'colour-portraits', section: 'paintings', kind: 'studies', heading: 'Paintings', composition: 'portraits', pageIds: ['colorful-abstract', 'oil-portrait-study'], artworkIds: ['colorful-abstract', 'oil-portrait-study'] },
      { id: 'portrait-studies', section: 'paintings', kind: 'studies', heading: 'Paintings', headingStyle: 'context', composition: 'tall-portraits', pageIds: ['the-color-of-laughter', 'self-portrait-in-gold'], artworkIds: ['the-color-of-laughter', 'self-portrait-in-gold'] },
    ],
  },
  {
    id: 'sketches', section: 'sketches', label: 'Sketches & process',
    pages: [
      composePage('silver', 'Sketches'),
      { ...composePage('sisters', 'Sketches'), headingStyle: 'context' },
    ],
  },
]

export const phonePages: readonly BookPagePlan[] = pages.map((page) => ({
  ...page,
  pageIds: [page.id],
  heading: page.section === 'paintings' ? 'Paintings' : page.section === 'sketches' ? 'Sketches' : undefined,
}))
