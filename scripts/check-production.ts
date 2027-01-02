import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { artworks } from '../src/data/artworks.ts'
import { site } from '../src/data/site.ts'
import { displayAsset } from '../src/lib/displayAsset.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const publicRoot = path.join(root, 'public')
const outputRoot = path.join(root, 'dist')
const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex')

async function files(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  return (await Promise.all(entries.map(async (entry) => entry.isDirectory()
    ? (await files(path.join(directory, entry.name))).map((name) => `${entry.name}/${name}`)
    : [entry.name]))).flat()
}

// Windows existence checks alone miss filename errors on Vercel's case-sensitive filesystem.
async function exactFile(directory: string, pathname: string) {
  assert.ok(!path.isAbsolute(pathname) && !pathname.split('/').includes('..'), `Unsafe asset path: ${pathname}`)
  let location = directory
  for (const segment of pathname.split('/')) {
    assert.ok((await readdir(location)).includes(segment), `Missing asset or capitalization mismatch: ${pathname}`)
    location = path.join(location, segment)
  }
  return readFile(location)
}

const referenced = new Set<string>()
async function asset(url: string, from = 'index.html') {
  if (/^(data:|#)/.test(url)) return
  assert.doesNotMatch(url, /^(?:https?:)?\/\//, `Unexpected external asset: ${url}`)
  const pathname = decodeURIComponent(new URL(url, `https://build.invalid/${from}`).pathname).slice(1)
  await exactFile(outputRoot, pathname)
  referenced.add(pathname)
}

const output = await files(outputRoot)
const publicFiles = await files(publicRoot)
const browserFiles = publicFiles.filter((filename) => !/\.hei[cf]$/i.test(filename))
const expected = new Set(['index.html', ...browserFiles])
let bytes = 0
for (const filename of output) {
  assert.ok(expected.has(filename) || /^assets\/[^/]+\.(?:js|css|woff2?|ttf|otf|png|jpe?g|svg|webp)$/.test(filename), `Unexpected production file: ${filename}`)
  assert.doesNotMatch(filename, /\.hei[cf]$/i, `Camera original must not be public: ${filename}`)
  const content = await exactFile(outputRoot, filename)
  bytes += content.length
  assert.ok(!/(?:^|\/)(?:\.env(?:\..*)?|\.git|\.tools|tests?|docs|node_modules)(?:\/|$)|\.map$|\.tsbuildinfo$|\.hei[cf]\.\d+\.tmp$/i.test(filename), `Development/private file in output: ${filename}`)
  assert.doesNotMatch(filename, /\.(?:tsx?|pem|key|pfx|p12|log|tmp)$|(?:^|\/)\.(?:jobs|results)-/i, `Source, private key or temporary file in output: ${filename}`)
  if (/\.(?:html|css|js|svg|json)$/.test(filename)) {
    const text = content.toString('utf8')
    assert.doesNotMatch(text, /localhost(?::\d+)?|127\.0\.0\.1|C:\\Users\\|\/Users\/|\/home\/[^/]+\//i, `Local reference in ${filename}`)
    assert.doesNotMatch(text, /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{30,}\b/, `Credential pattern in ${filename}`)
    if (filename.endsWith('.css')) {
      for (const match of text.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)) await asset(match[1], filename)
    }
  }
}
for (const filename of browserFiles) {
  assert.equal(hash(await exactFile(outputRoot, filename)), hash(await exactFile(publicRoot, filename)), `Changed or missing public asset: ${filename}`)
}

let processImages = 0, awardPhotos = 0
for (const artwork of artworks) {
  for (const image of [artwork, ...(artwork.processImages ?? []), ...(artwork.awardPhoto ? [artwork.awardPhoto] : [])]) {
    const prepared = displayAsset(image.image, image.width, image.height)
    assert.ok(prepared.src, `Unprepared image: ${artwork.id}`)
    if (!/\.hei[cf](?:[?#]|$)/i.test(image.image)) await asset(image.image)
    await asset(prepared.src)
  }
  processImages += artwork.processImages?.length ?? 0
  awardPhotos += artwork.awardPhoto ? 1 : 0
}
if (site.portrait) await asset(site.portrait.src)
if (site.resumeUrl?.startsWith('/')) await asset(site.resumeUrl)
await asset(site.sharing.image)

const html = await readFile(path.join(outputRoot, 'index.html'), 'utf8')
assert.ok(html.includes(`<title>${site.name} | ${site.tagline}</title>`), 'Missing portfolio title')
assert.doesNotMatch(html, /prototype|\/src\/main\.tsx|@vite\/client/i)
for (const match of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g)) await asset(match[1])
for (const key of ['og:title', 'og:description', 'og:image', 'og:image:alt', 'twitter:card', 'twitter:image']) {
  assert.ok(html.includes(`="${key}"`), `Missing sharing metadata: ${key}`)
}
const sharingImage = await exactFile(outputRoot, site.sharing.image.slice(1))
assert.equal(sharingImage.readUInt16BE(0), 0xffd8, 'Sharing image must be a JPEG')
console.log(`[production] ${output.length} files (${(bytes / 1_000_000).toFixed(1)} MB); ${referenced.size} exact-case referenced assets verified.`)
console.log(`[production] ${artworks.length} artworks, ${processImages} configured process images, ${awardPhotos} configured award photos; browser assets are byte-identical and HEIC originals are excluded.`)
console.log('[production] Metadata/favicon/textures verified; no local URLs, source maps, credential patterns or development files found in dist.')
