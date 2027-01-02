import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, unlink } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import manifest from '../src/generated/art-assets.json' with { type: 'json' }

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
function outputPath(url: string) {
  const target = path.resolve(root, url.slice(1))
  const relative = path.relative(root, target)
  assert.ok(url.startsWith('/') && relative && !relative.startsWith('..') && !path.isAbsolute(relative), 'Asset must stay inside dist')
  return target
}

// Browsers use the full-resolution prepared JPEGs. Camera HEIC sources can carry
// GPS metadata and are build inputs only; never modify or publish the originals.
let removed = 0
for (const [source, asset] of Object.entries(manifest.assets)) {
  assert.match(source, /\.hei[cf]$/i)
  const display = await readFile(outputPath(asset.display))
  assert.equal(createHash('sha256').update(display).digest('hex'), asset.outputHash, `Invalid display copy for ${source}`)
  try {
    await unlink(outputPath(source))
    removed++
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
}
console.log(`[production] Excluded ${removed} camera HEIC source copies from dist; repository originals and display JPEGs unchanged.`)
