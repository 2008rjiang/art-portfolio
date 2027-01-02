import assert from 'node:assert/strict'
import { test } from 'node:test'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { prepareArt, repositoryRoot } from '../scripts/prepare-art.mjs'
import { displayAsset } from '../src/lib/displayAsset.ts'

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const manifest = JSON.parse(await fs.readFile(new URL('../src/generated/art-assets.json', import.meta.url), 'utf8'))

test('all generated files have output dimensions and hashes; sources are preserved and never rendered directly', async () => {
  assert.ok(Object.keys(manifest.assets).length > 0)
  for (const [source, asset] of Object.entries(manifest.assets)) {
    assert.equal(hash(await fs.readFile(path.join(repositoryRoot, 'public', source))), asset.sourceHash)
    assert.equal(hash(await fs.readFile(path.join(repositoryRoot, 'public', asset.display))), asset.outputHash)
    assert.equal(asset.decoder, 'Microsoft HEIF Decoder')
    assert.equal(asset.embeddedOutputProfile, true)
    assert.equal(asset.width * asset.height, asset.sourceWidth * asset.sourceHeight)
    for (const url of [source, encodeURI(source), `${encodeURI(source)}?v=1`]) {
      assert.deepEqual(displayAsset(url, 1, 1), { src: asset.display, width: asset.width, height: asset.height })
    }
  }
  for (const extension of ['jpg', 'JPG', 'png', 'webp']) {
    const source = `/already supported/作品.${extension}`
    assert.deepEqual(displayAsset(source, 17, 29), { src: source, width: 17, height: 29 })
  }
  assert.equal(displayAsset('/missing/作品.HEIC', 17, 29).src, undefined)
  assert.equal(displayAsset('/missing/lower.heic?version=2', 17, 29).src, undefined)
})

test('preparation is idempotent and valid checked-in outputs work without a Windows decoder', async () => {
  const manifestPath = path.join(repositoryRoot, 'src/generated/art-assets.json')
  const before = await fs.stat(manifestPath)
  const result = await prepareArt({ platform: 'linux' })
  assert.equal(result.converted, 0)
  assert.equal(result.reused, Object.keys(manifest.assets).length)
  assert.equal(result.changed, false)
  assert.equal((await fs.stat(manifestPath)).mtimeMs, before.mtimeMs)
})

test('real HEIC conversion handles Unicode/case/collisions, invalid caches, changed sources and source-specific failures', { skip: process.platform !== 'win32' }, async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-art-'))
  t.after(() => fs.rm(root, { recursive: true, force: true }))
  const directory = path.join(root, 'public/art/paintings')
  await fs.mkdir(directory, { recursive: true })
  const entries = Object.keys(manifest.assets)
  const original = await fs.readFile(path.join(repositoryRoot, 'public', entries[0]))
  const second = await fs.readFile(path.join(repositoryRoot, 'public', entries[1]))
  const sources = ['作品 (1).HEIC', '作品 (1).heic.copy.heic']
  // Windows filenames are case-insensitive, so use distinct stems, not casing alone.
  await fs.writeFile(path.join(directory, sources[0]), original)
  await fs.writeFile(path.join(directory, sources[1]), original)
  await fs.writeFile(path.join(directory, 'supported.JPG'), 'not a conversion input')
  const first = await prepareArt({ root })
  assert.equal(first.sources, 2)
  assert.equal(first.converted, 1) // Identical bytes share one display copy, never a catalog entry.
  const prepared = JSON.parse(await fs.readFile(first.manifestPath, 'utf8'))
  const outputs = Object.values(prepared.assets)
  assert.equal(outputs[0].display, outputs[1].display)
  assert.equal(outputs[0].width, manifest.assets[entries[0]].width)
  const secondRun = await prepareArt({ root })
  assert.equal(secondRun.converted, 0)
  assert.equal(secondRun.changed, false)
  await fs.writeFile(path.join(root, 'public', outputs[0].display), 'corrupt cached output')
  assert.equal((await prepareArt({ root })).converted, 1)
  await fs.writeFile(path.join(directory, sources[1]), second)
  assert.equal((await prepareArt({ root })).converted, 1)
  const changed = JSON.parse(await fs.readFile(first.manifestPath, 'utf8'))
  const changedOutputs = Object.values(changed.assets)
  assert.notEqual(changedOutputs[0].display, changedOutputs[1].display)
  assert.equal(hash(await fs.readFile(path.join(directory, sources[0]))), hash(original))
  await fs.writeFile(path.join(directory, 'broken.heic'), 'this is not an HEIC')
  await assert.rejects(prepareArt({ root, platform: 'linux' }), /broken\.heic.*Windows WIC/)
  await assert.rejects(prepareArt({ root }), /broken\.heic.*(decoder|readable)/)
  assert.equal(hash(await fs.readFile(path.join(directory, sources[0]))), hash(original))
})

test('WIC conversion honors all eight EXIF orientations and preserves source color appearance', { skip: process.platform !== 'win32' }, async (t) => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-orientation-'))
  t.after(() => fs.rm(directory, { recursive: true, force: true }))
  const source = Object.keys(manifest.assets).find((source) => source.includes('Fleeting'))
  const result = spawnSync('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(repositoryRoot, 'tests/verify-conversion.ps1'), '-Directory', directory, '-Source', path.join(repositoryRoot, 'public', source), '-Display', path.join(repositoryRoot, 'public', manifest.assets[source].display)], { encoding: 'utf8', windowsHide: true })
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(result.stdout, /8 orientations passed/)
  assert.match(result.stdout, /HEIC color samples passed/)
})
