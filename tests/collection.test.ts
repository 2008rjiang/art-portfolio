import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { artworks, developmentArtworks } from '../src/data/artworks.ts'
import { pages } from '../src/data/bookLayout.ts'
import { collectionResults, collectionYears, defaultFilters, sectionOrder } from '../src/lib/collection.ts'

test('every imported original has a unique record, local image and book destination', () => {
  assert.equal(artworks.length, 11)
  assert.equal(new Set(artworks.map((item) => item.id)).size, 11)
  for (const artwork of artworks) {
    assert.ok(artwork.sourceFile && existsSync(artwork.sourceFile))
    assert.ok(existsSync(`public${decodeURIComponent(artwork.image)}`))
    assert.ok(pages.some((page) => (page.artworkIds as readonly string[]).includes(artwork.id)))
    assert.equal(artwork.isSample, false)
    assert.ok(artwork.width > 0 && artwork.height > 0)
  }
  assert.ok(developmentArtworks.every((item) => item.isSample))
  assert.ok(!developmentArtworks.some((item) => artworks.some((active) => active.id === item.id)))
})

test('filters preserve source order and remove repeated IDs without fabricating dates', () => {
  const fixture = [{ ...artworks[0], year: 2024 }, { ...artworks[1], year: 2025 }, artworks[9], artworks[0]]
  assert.deepEqual(collectionResults(fixture, defaultFilters).map((item) => item.id), [artworks[0].id, artworks[1].id, artworks[9].id])
  assert.deepEqual(collectionYears(fixture), [2025, 2024])
  assert.deepEqual(collectionResults(fixture, { section: 'paintings', year: 2025 }).map((item) => item.id), [artworks[1].id])
  assert.deepEqual(collectionResults(fixture, { section: 'sketches', year: 'undated' }).map((item) => item.id), [artworks[9].id])
  assert.equal(collectionResults(fixture, { section: 'sketches', year: 2024 }).length, 0)
  assert.equal(collectionResults(artworks, { section: 'paintings', year: 'all' }).length, 9)
  assert.deepEqual(collectionYears(artworks), [])
})

test('book detail order is confined to the selected artwork section', () => {
  assert.deepEqual(sectionOrder(artworks, 'sisters'), ['silver', 'sisters'])
  assert.equal(sectionOrder(artworks, 'masquerade').length, 9)
  assert.deepEqual(sectionOrder(artworks, 'does-not-exist'), [])
})
