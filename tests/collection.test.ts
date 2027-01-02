import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { artworks, developmentArtworks } from '../src/data/artworks.ts'
import { pages, featuredArtworkIds } from '../src/data/bookLayout.ts'
import { collectionMedia, collectionResults, collectionYears, defaultFilters, normalizeMedium, sectionOrder, updateCollectionFilters } from '../src/lib/collection.ts'
import type { Artwork } from '../src/data/artworks.ts'
import { primaryArtworks } from '../src/data/editorial.ts'

test('every imported original has a unique record, local image and book destination', () => {
  const files = (['paintings', 'sketches'] as const).flatMap((section) => readdirSync(`public/art/${section}`).filter((filename) => /\.(heic|heif|jpe?g|png|webp|avif|svg)$/i.test(filename)).map((filename) => `public/art/${section}/${filename}`))
  assert.equal(artworks.length, files.length)
  assert.equal(new Set(artworks.map((item) => item.id)).size, artworks.length)
  assert.deepEqual(artworks.map((item) => item.sourceFile).sort(), files.sort())
  for (const artwork of artworks) {
    assert.ok(artwork.sourceFile && existsSync(artwork.sourceFile))
    // existsSync is case-insensitive on Windows; compare actual directory
    // names too so paths remain correct on case-sensitive hosting.
    assert.ok(readdirSync(path.dirname(artwork.sourceFile!)).includes(path.basename(artwork.sourceFile!)))
    assert.equal(`public${decodeURIComponent(artwork.image)}`, artwork.sourceFile)
    assert.ok(existsSync(`public${decodeURIComponent(artwork.image)}`))
    assert.equal(pages.some((page) => (page.artworkIds as readonly string[]).includes(artwork.id)), primaryArtworks(artworks).some((item) => item.id === artwork.id))
    assert.equal(artwork.isSample, false)
    assert.ok(artwork.width > 0 && artwork.height > 0)
  }
  assert.ok(developmentArtworks.every((item) => item.isSample))
  assert.ok(!developmentArtworks.some((item) => artworks.some((active) => active.id === item.id)))
})

const fixture: Artwork[] = [
  { ...artworks[0], id: 'a', section: 'paintings', medium: 'Oil on canvas', year: 2024 },
  { ...artworks[0], id: 'b', section: 'paintings', medium: 'Acrylic', year: 2025 },
  { ...artworks[0], id: 'c', section: 'sketches', medium: 'Charcoal on paper', year: 2024 },
  { ...artworks[0], id: 'd', section: 'sketches', medium: 'Graphite pencil', year: null },
  { ...artworks[0], id: 'e', section: 'paintings', medium: 'Mixed Media', year: null },
  { ...artworks[0], id: 'f', section: 'paintings', medium: 'Oil', year: 2022 },
]

test('actual medium labels normalize whitespace/case while retaining mixed and unknown media', () => {
  for (const [label, expected] of [['Oil on canvas', 'oil on canvas'], ['  OIL  on linen ', 'oil on linen'], ['Acrylic', 'acrylic'], ['Charcoal on paper', 'charcoal on paper'], ['Graphite pencil', 'graphite pencil'], ['Mixed  MEDIA', 'mixed media'], ['Oil / Acrylic', 'oil / acrylic']]) {
    assert.equal(normalizeMedium(label), expected)
  }
  for (const label of [null, '', '   \t ']) {
    assert.equal(normalizeMedium(label), null)
  }
})

test('newest/oldest sorting is stable within years and keeps null years last without mutating records', () => {
  const source = [...fixture, { ...fixture[0], year: 2030 }]
  const before = structuredClone(source)
  assert.deepEqual(collectionResults(source, { ...defaultFilters, order: 'newest' }).map((item) => item.id), ['b', 'a', 'c', 'f', 'd', 'e'])
  assert.deepEqual(collectionResults(source, { ...defaultFilters, order: 'oldest' }).map((item) => item.id), ['f', 'a', 'c', 'b', 'd', 'e'])
  assert.deepEqual(source, before)
  assert.deepEqual(collectionYears(fixture), [2025, 2024, 2022])
})

test('medium, year and section filters combine and include Mixed Media as a real option', () => {
  assert.deepEqual(collectionResults(fixture, { ...defaultFilters, medium: 'oil on canvas' }).map((item) => item.id), ['a'])
  assert.deepEqual(collectionResults(fixture, { ...defaultFilters, medium: 'oil', year: 2022 }).map((item) => item.id), ['f'])
  assert.deepEqual(collectionResults(fixture, { ...defaultFilters, medium: 'mixed media' }).map((item) => item.id), ['e'])
  assert.deepEqual(collectionResults(fixture, { ...defaultFilters, section: 'sketches', year: 'undated' }).map((item) => item.id), ['d'])
  assert.deepEqual(collectionResults(fixture, { ...defaultFilters, year: 'undated' }).map((item) => item.id), ['d', 'e'])
  assert.equal(collectionResults(fixture, { ...defaultFilters, section: 'sketches', year: 2025 }).length, 0)
  assert.ok(collectionResults(fixture, defaultFilters).some((item) => item.id === 'e'))
})

test('section changes reset incompatible media while retaining compatible filters and order', () => {
  assert.deepEqual(collectionMedia(fixture, 'all').map((item) => item.label), ['Acrylic', 'Charcoal on paper', 'Graphite pencil', 'Mixed Media', 'Oil', 'Oil on canvas'])
  assert.deepEqual(collectionMedia(fixture, 'paintings').map((item) => item.label), ['Acrylic', 'Mixed Media', 'Oil', 'Oil on canvas'])
  assert.deepEqual(collectionMedia(fixture, 'sketches').map((item) => item.label), ['Charcoal on paper', 'Graphite pencil'])
  const filters = { ...defaultFilters, section: 'paintings' as const, medium: 'acrylic', year: 2024, order: 'oldest' as const }
  assert.deepEqual(updateCollectionFilters(fixture, filters, { section: 'sketches' }), { ...filters, section: 'sketches', medium: 'all' })
  assert.equal(updateCollectionFilters(fixture, filters, { section: 'all' }).medium, 'acrylic')
  assert.equal(filters.medium, 'acrylic')
  const variants = [...fixture, { ...fixture[0], id: 'variant', medium: ' OIL  on CANVAS ' }, { ...fixture[0], id: 'blank', medium: ' ' }]
  assert.equal(collectionMedia(variants, 'all').filter((item) => item.value === 'oil on canvas').length, 1)
  assert.deepEqual(collectionResults(variants, { ...defaultFilters, medium: 'oil on canvas' }).map((item) => item.id), ['a', 'variant'])
})

test('gallery defaults feature the exact homepage sequence, then chronological remaining records once', () => {
  const source = [...artworks, artworks[0]]
  const result = collectionResults(source, defaultFilters).map((item) => item.id)
  assert.equal(defaultFilters.order, 'featured')
  const remainder = artworks.filter((item) => !(featuredArtworkIds as readonly string[]).includes(item.id)).sort((a, b) => a.year === null ? b.year === null ? 0 : 1 : b.year === null ? -1 : b.year - a.year)
  assert.deepEqual(result, [...featuredArtworkIds, ...remainder.map((item) => item.id)])
  assert.equal(new Set(result).size, artworks.length)
  assert.deepEqual(collectionResults(source, { ...defaultFilters, section: 'sketches' }).map((item) => item.id), result.filter((id) => artworks.find((item) => item.id === id)?.section === 'sketches'))
})

test('featured remainder keeps equal-year order and nulls last after filtering without mutating source data', () => {
  const source: Artwork[] = [
    { ...fixture[0], id: 'undated-first', year: null },
    { ...fixture[0], id: 'older', year: 2019 },
    { ...fixture[0], id: 'tie-first', year: 2024 },
    { ...fixture[0], id: 'fleeting-eternity', year: 2010 },
    { ...fixture[0], id: 'newest', year: 2025 },
    { ...fixture[0], id: 'tie-second', year: 2024 },
    { ...fixture[0], id: 'undated-last', year: null },
  ]
  const before = structuredClone(source)
  assert.deepEqual(collectionResults([...source, source[2]], defaultFilters).map((item) => item.id), ['fleeting-eternity', 'newest', 'tie-first', 'tie-second', 'older', 'undated-first', 'undated-last'])
  assert.deepEqual(collectionResults(source, { ...defaultFilters, year: 2024 }).map((item) => item.id), ['tie-first', 'tie-second'])
  assert.deepEqual(collectionResults(source, { ...defaultFilters, year: 'undated' }).map((item) => item.id), ['undated-first', 'undated-last'])
  assert.deepEqual(source, before)
})

test('book detail order is confined to the selected artwork section', () => {
  assert.deepEqual(sectionOrder(artworks, 'sisters'), pages.filter((page) => page.section === 'sketches').map((page) => page.id))
  assert.equal(sectionOrder(artworks, 'sisters').length, primaryArtworks(artworks).filter((item) => item.section === 'sketches').length)
  assert.equal(sectionOrder(artworks, 'masquerade').length, primaryArtworks(artworks).filter((item) => item.section === 'paintings').length)
  assert.deepEqual(sectionOrder(fixture, 'a'), ['b', 'a'])
  assert.deepEqual(sectionOrder(artworks, 'oil-study-2'), [])
  assert.deepEqual(sectionOrder(artworks, 'does-not-exist'), [])
})
