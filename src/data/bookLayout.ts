import { artworks } from './artworks.ts'
import type { Artwork, Section } from './artworks.ts'
import { sectionLabels } from './sections.ts'
import { chronologicalArtworks } from '../lib/artworkOrder.ts'

export type BookSection = 'home' | Section
export type PageKind = 'welcome' | 'collage' | 'artwork'
// Artwork IDs themselves remain the canonical anchors across all projections.
export type PageId = string
type AtomicPage = { id: PageId; section: BookSection; kind: PageKind; artworkIds: readonly string[] }
export type BookPagePlan = {
  id: string
  section: BookSection
  kind: PageKind | 'studies' | 'verso'
  pageIds: readonly PageId[]
  artworkIds: readonly string[]
  heading?: string
  headingStyle?: 'primary' | 'context'
  composition?: 'stack' | 'portraits'
  yearLabel?: string
  note?: string
}
export type Spread = { id: string; section: BookSection; label: string; pages: readonly BookPagePlan[] }

// The homepage preview is deliberately independent of notebook chronology.
// All works Featured first reuses this exact selection and order.
export const featuredArtworkIds = ['fleeting-eternity', 'silver', 'masquerade'] as const

function yearLabel(items: readonly Artwork[]) {
  const years = [...new Set(items.flatMap((item) => item.year === null ? [] : [item.year]))]
  const dated = years.length > 1 ? `${years[0]}–${years.at(-1)}` : years[0]?.toString()
  return [dated, items.some((item) => item.year === null) ? 'Undated' : undefined].filter(Boolean).join(' · ')
}

function composeArtPage(items: readonly Artwork[], section: Section): BookPagePlan {
  const single = items.length === 1
  return {
    id: single ? items[0].id : `${section}:${items[0].id}`,
    section, kind: single ? 'artwork' : 'studies',
    pageIds: items.map((item) => item.id), artworkIds: items.map((item) => item.id),
    heading: sectionLabels[section], yearLabel: yearLabel(items),
    composition: single ? undefined : items.every((item) => item.width > item.height) ? 'stack' : 'portraits',
  }
}

function paginate(items: readonly Artwork[], section: Section) {
  const groups: Artwork[][] = []
  for (let index = 0; index < items.length;) {
    // The newest two paintings and detailed drawings get room individually.
    // Remaining chronological neighbors pair according to their proportions.
    const count = section === 'sketches' || index < 2 || items[index].height / items[index].width > 1.7 ? 1 : 2
    groups.push(items.slice(index, index + count))
    index += count
  }
  // Complete the final spread without duplicating work or inventing content.
  if (groups.length % 2 && groups.length > 1) {
    const pair = groups.map((group) => group.length).lastIndexOf(2)
    if (pair >= 0) groups.splice(pair, 1, [groups[pair][0]], [groups[pair][1]])
    else groups.splice(-2, 2, [...groups.at(-2)!, ...groups.at(-1)!])
  }
  const plans = groups.map((group) => composeArtPage(group, section))
  if (plans.length === 1) plans.push({ id: `${section}:verso`, section, kind: 'verso', pageIds: [], artworkIds: [] })
  return plans
}

export function buildReadingPlan(items: readonly Artwork[]) {
  const opening: AtomicPage[] = [
    { id: 'welcome', section: 'home', kind: 'welcome', artworkIds: [] },
    { id: 'collected', section: 'home', kind: 'collage', artworkIds: featuredArtworkIds },
  ]
  const pages: AtomicPage[] = [...opening]
  const spreads: Spread[] = [{ id: 'opening', section: 'home', label: 'Opening spread', pages: opening.map((page) => ({ ...page, pageIds: [page.id] })) }]
  for (const section of ['paintings', 'sketches'] as const) {
    // Sort the complete section BEFORE grouping/pagination, never page by page.
    const ordered = chronologicalArtworks(items.filter((item) => item.section === section))
    pages.push(...ordered.map((item): AtomicPage => ({ id: item.id, section, kind: 'artwork', artworkIds: [item.id] })))
    const plans = paginate(ordered, section)
    for (let index = 0; index < plans.length; index += 2) {
      const pair = plans.slice(index, index + 2).map((plan, side): BookPagePlan => ({ ...plan, headingStyle: side === 0 ? 'primary' : 'context' }))
      const spreadItems = ordered.filter((item) => pair.some((plan) => plan.artworkIds.includes(item.id)))
      spreads.push({ id: index === 0 ? section : `${section}-${index / 2 + 1}`, section, label: `${sectionLabels[section]} · ${yearLabel(spreadItems)}`, pages: pair })
    }
  }
  const phonePages: BookPagePlan[] = pages.map((page) => ({
    ...page, pageIds: [page.id],
    heading: page.section === 'home' ? undefined : sectionLabels[page.section],
    yearLabel: page.kind === 'artwork' ? yearLabel(items.filter((item) => item.id === page.id)) : undefined,
  }))
  return { pages, spreads, phonePages }
}

export const { pages, spreads, phonePages } = buildReadingPlan(artworks)
