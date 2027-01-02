import { artworks } from './artworks.ts'
import type { Artwork, Section } from './artworks.ts'
import { sectionLabels } from './sections.ts'
import { chronologicalArtworks } from '../lib/artworkOrder.ts'
import { featuredArtworkIds, primaryArtworks } from './editorial.ts'
export { featuredArtworkIds } from './editorial.ts'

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
  composition?: 'stack' | 'portraits' | 'portrait-landscape'
  columnWeights?: readonly [number, number]
  yearLabel?: string
  note?: string
}
export type Spread = { id: string; section: BookSection; label: string; pages: readonly BookPagePlan[] }

// Editorial membership and the homepage/gallery featured order have one source.
export const notebookArtworks = primaryArtworks(artworks)
const featured = new Set<string>(featuredArtworkIds)

function yearLabel(items: readonly Artwork[]) {
  const years = [...new Set(items.flatMap((item) => item.year === null ? [] : [item.year]))]
  const dated = years.length > 1 ? `${years[0]}–${years.at(-1)}` : years[0]?.toString()
  return [dated, items.some((item) => item.year === null) ? 'Undated' : undefined].filter(Boolean).join(' · ')
}

type DesktopGroup = { ids: readonly string[]; composition?: BookPagePlan['composition'] }

// These are presentation choices, never artwork metadata or sorting rules.
// Apply a group only when its complete sequence is still consecutive after
// sorting. A later date edit cannot silently pull a work out of reading order.
const desktopGroups: readonly DesktopGroup[] = [
  { ids: ['masquerade', 'abstract-acrylic-1'], composition: 'stack' },
  { ids: ['bust-sketch-5', 'silver'], composition: 'portraits' },
]

function composeArtPage(items: readonly Artwork[], section: Section, override?: DesktopGroup): BookPagePlan {
  const single = items.length === 1
  const composition = single ? undefined : override?.composition ?? (items.every((item) => item.width > item.height) ? 'stack' : 'portraits')
  return {
    id: single ? items[0].id : `${section}:${items[0].id}`,
    section, kind: single ? 'artwork' : 'studies',
    pageIds: items.map((item) => item.id), artworkIds: items.map((item) => item.id),
    heading: sectionLabels[section], yearLabel: yearLabel(items),
    composition,
    // Matching portrait heights use each image's proportions, rather than
    // forcing dissimilar photos into equal-width columns.
    columnWeights: composition === 'portraits'
      ? items.some((item) => featured.has(item.id))
        ? [featured.has(items[0].id) ? 1.6 : 1, featured.has(items[1].id) ? 1.6 : 1]
        : [items[0].width / items[0].height, items[1].width / items[1].height]
      : undefined,
  }
}

function paginate(items: readonly Artwork[], section: Section) {
  const plans: BookPagePlan[] = []
  for (let index = 0; index < items.length;) {
    const override = desktopGroups.find((group) => group.ids.every((id, offset) => items[index + offset]?.id === id && !featured.has(id)))
    const count = override?.ids.length ?? 1
    plans.push(composeArtPage(items.slice(index, index + count), section, override))
    index += count
  }
  // Balance a future odd plan with consecutive singles, preferring a comparison
  // without featured works. Current sections finish with artwork on both faces.
  if (plans.length % 2) {
    const candidates = plans.slice(0, -1).flatMap((page, index) => page.artworkIds.length === 1 && plans[index + 1].artworkIds.length === 1 ? [index] : [])
    candidates.sort((a, b) => [...plans[a].artworkIds, ...plans[a + 1].artworkIds].filter((id) => featured.has(id)).length - [...plans[b].artworkIds, ...plans[b + 1].artworkIds].filter((id) => featured.has(id)).length)
    const index = candidates[0]
    if (index !== undefined) {
      const ids = [...plans[index].artworkIds, ...plans[index + 1].artworkIds]
      plans.splice(index, 2, composeArtPage(items.filter((item) => ids.includes(item.id)), section))
    } else {
      // If singles are separated by comparisons, split a comparison rather
      // than manufacture a blank last page. A lone work is the only exception.
      const pairIndex = plans.map((page) => page.artworkIds.length).lastIndexOf(2)
      if (pairIndex >= 0) {
        const pair = plans[pairIndex].artworkIds.map((id) => items.find((item) => item.id === id)!)
        plans.splice(pairIndex, 1, ...pair.map((item) => composeArtPage([item], section)))
      }
    }
  }
  if (plans.length % 2) plans.push({ id: `${section}:verso`, section, kind: 'verso', pageIds: [], artworkIds: [] })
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
    const ordered = chronologicalArtworks(primaryArtworks(items).filter((item) => item.section === section))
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
