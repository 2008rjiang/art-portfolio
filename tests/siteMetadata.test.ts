import assert from 'node:assert/strict'
import { test } from 'node:test'
import { siteMetadata } from '../src/lib/siteMetadata.ts'

const content = (environment: Parameters<typeof siteMetadata>[0], key: string) => siteMetadata(environment).find((tag) => tag.attrs?.property === key || tag.attrs?.name === key)?.attrs?.content

test('sharing metadata uses production host on previews and supports an explicit deployment base', () => {
  const environment = { VERCEL_PROJECT_PRODUCTION_URL: 'rachel.vercel.app', VERCEL_URL: 'preview.vercel.app' }
  assert.equal(content(environment, 'og:url'), 'https://rachel.vercel.app/')
  assert.equal(content(environment, 'og:image'), 'https://rachel.vercel.app/social-preview.jpg')
  assert.equal(content({ VERCEL_URL: 'preview.vercel.app' }, 'twitter:image'), 'https://preview.vercel.app/social-preview.jpg')
  assert.equal(content({ ...environment, SITE_URL: 'https://art.example/portfolio' }, 'og:image'), 'https://art.example/portfolio/social-preview.jpg')
})

test('local builds do not invent a domain or publish localhost in metadata', () => {
  assert.equal(content({}, 'og:url'), undefined)
  assert.equal(content({}, 'og:image'), '/social-preview.jpg')
  assert.equal(content({}, 'twitter:card'), 'summary_large_image')
  assert.match(siteMetadata({}).find((tag) => tag.tag === 'title')!.children!, /Rachel Jiang/)
  assert.doesNotMatch(JSON.stringify(siteMetadata({})), /prototype|localhost|127\.0\.0\.1/)
})

test('invalid or private deployment URLs fail instead of entering sharing tags', () => {
  for (const SITE_URL of ['not a url', 'http://art.example', 'https://localhost:5173', 'https://127.0.0.1', 'https://[::1]', 'https://user:secret@art.example', 'https://art.example/?token=secret', 'https://art.example/#fragment']) {
    assert.throws(() => siteMetadata({ SITE_URL }))
  }
})
