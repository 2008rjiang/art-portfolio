import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
export const repositoryRoot = path.resolve(scriptDirectory, '..')
const conversionScript = path.join(scriptDirectory, 'convert-heic.ps1')
const heicPattern = /\.hei[cf]$/i
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

export function jpegDimensions(bytes) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('Output is not an actual JPEG')
  let offset = 2
  while (offset + 8 < bytes.length) {
    if (bytes[offset++] !== 0xff) throw new Error('Invalid JPEG marker')
    while (bytes[offset] === 0xff) offset++
    const marker = bytes[offset++]
    if (marker === 0xd9 || marker === 0xda) break
    if (marker === 0x01 || marker >= 0xd0 && marker <= 0xd7) continue
    const length = bytes.readUInt16BE(offset)
    if (length < 2 || offset + length > bytes.length) throw new Error('Truncated JPEG output')
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      const height = bytes.readUInt16BE(offset + 3), width = bytes.readUInt16BE(offset + 5)
      if (!width || !height) throw new Error('Invalid JPEG dimensions')
      return { width, height }
    }
    offset += length
  }
  throw new Error('JPEG dimensions not found')
}

async function scan(directory) {
  const files = []
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name)
    if (entry.isDirectory() && entry.name !== '_display') files.push(...await scan(filename))
    else if (entry.isFile() && heicPattern.test(entry.name)) files.push(filename)
  }
  return files.sort()
}

async function readManifest(filename) {
  try { return JSON.parse(await fs.readFile(filename, 'utf8')) }
  catch (error) { if (error.code === 'ENOENT') return null; throw new Error(`Cannot read asset manifest ${filename}: ${error.message}`, { cause: error }) }
}

async function writeIfChanged(filename, value) {
  const content = `${JSON.stringify(value, null, 2)}\n`
  try { if (await fs.readFile(filename, 'utf8') === content) return false } catch (error) { if (error.code !== 'ENOENT') throw error }
  await fs.mkdir(path.dirname(filename), { recursive: true })
  const temporary = `${filename}.${process.pid}.tmp`
  await fs.writeFile(temporary, content)
  await fs.rename(temporary, filename)
  return true
}

export function runWicConversion(jobsPath, resultsPath) {
  return new Promise((resolve, reject) => {
    const processHandle = spawn('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', conversionScript, '-JobsPath', jobsPath, '-ResultsPath', resultsPath], { windowsHide: true, stdio: ['ignore', 'inherit', 'pipe'] })
    let errors = ''
    processHandle.stderr.on('data', (chunk) => { errors += chunk.toString() })
    processHandle.on('error', (error) => reject(new Error(`Windows WIC converter could not start: ${error.message}`)))
    processHandle.on('close', (code) => code === 0 ? resolve() : reject(new Error(errors.trim() || `WIC conversion exited with code ${code}`)))
  })
}

export async function prepareArt({ root = repositoryRoot, convert = runWicConversion, platform = process.platform } = {}) {
  const publicRoot = path.join(root, 'public')
  const displayRoot = path.join(publicRoot, 'art', '_display')
  const manifestPath = path.join(root, 'src', 'generated', 'art-assets.json')
  // Git checkouts may use LF or CRLF; that must not invalidate portable caches.
  const recipe = digest((await fs.readFile(conversionScript, 'utf8')).replace(/\r\n/g, '\n'))
  const previous = await readManifest(manifestPath)
  const assets = {}
  const jobs = new Map()
  let reused = 0
  await fs.mkdir(displayRoot, { recursive: true })
  const files = await scan(publicRoot)
  for (const sourcePath of files) {
    const source = `/${path.relative(publicRoot, sourcePath).split(path.sep).join('/')}`
    const sourceHash = digest(await fs.readFile(sourcePath))
    const display = `/art/_display/${recipe.slice(0, 12)}-${sourceHash}.jpg`
    const outputPath = path.join(publicRoot, ...display.slice(1).split('/'))
    const known = previous?.recipe === recipe && Object.values(previous.assets ?? {}).find((entry) => entry.sourceHash === sourceHash && entry.display === display)
    if (known) {
      try {
        const output = await fs.readFile(outputPath)
        const dimensions = jpegDimensions(output)
        if (digest(output) === known.outputHash && dimensions.width === known.width && dimensions.height === known.height) {
          assets[source] = { ...known, source }
          reused++
          continue
        }
      } catch { /* Missing/corrupt generated outputs are regenerated below. */ }
    }
    if (!jobs.has(display)) jobs.set(display, { source, sourcePath, outputPath: `${outputPath}.${process.pid}.tmp`, finalPath: outputPath, display, sourceHash, sources: [] })
    jobs.get(display).sources.push(source)
  }
  if (jobs.size) {
    const first = jobs.values().next().value.source
    if (platform !== 'win32' && convert === runWicConversion) throw new Error(`[art-assets] Cannot prepare ${first}: conversion requires Windows WIC with the HEIF decoder. Run npm run assets:prepare on the Windows workspace and include the generated JPEGs/manifest; valid cached outputs work on other build hosts.`)
    const jobsPath = path.join(displayRoot, `.jobs-${process.pid}.json`)
    const resultsPath = path.join(displayRoot, `.results-${process.pid}.json`)
    try {
      await fs.writeFile(jobsPath, JSON.stringify([...jobs.values()].map(({ source, sourcePath, outputPath }) => ({ source, sourcePath, outputPath }))))
      await convert(jobsPath, resultsPath)
      const rawResults = JSON.parse(await fs.readFile(resultsPath, 'utf8'))
      const results = Array.isArray(rawResults) ? rawResults : [rawResults]
      for (const job of jobs.values()) {
        const result = results.find((entry) => entry.source === job.source)
        if (!result) throw new Error(`Converter returned no result for ${job.source}`)
        const output = await fs.readFile(job.outputPath)
        const dimensions = jpegDimensions(output)
        if (dimensions.width !== result.width || dimensions.height !== result.height || dimensions.width * dimensions.height !== result.sourceWidth * result.sourceHeight) throw new Error(`Unexpected output dimensions for ${job.source}; no resizing is allowed`)
        if (digest(await fs.readFile(job.sourcePath)) !== job.sourceHash) throw new Error(`Source changed during conversion: ${job.source}. Run preparation again.`)
        await fs.rename(job.outputPath, job.finalPath)
        for (const source of job.sources) assets[source] = { source, display: job.display, sourceHash: job.sourceHash, outputHash: digest(output), ...dimensions, sourceWidth: result.sourceWidth, sourceHeight: result.sourceHeight, orientation: result.orientation, decoder: result.decoder, colorSpace: result.colorSpace, embeddedSourceProfile: result.embeddedSourceProfile, embeddedOutputProfile: result.embeddedOutputProfile }
      }
    } catch (error) {
      throw new Error(`[art-assets] ${error.message}`, { cause: error })
    } finally {
      await Promise.all([jobsPath, resultsPath, ...[...jobs.values()].map((job) => job.outputPath)].map((filename) => fs.rm(filename, { force: true })))
    }
  }
  const ordered = Object.fromEntries(Object.entries(assets).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))
  const changed = await writeIfChanged(manifestPath, { version: 1, recipe, assets: ordered })
  console.log(`[art-assets] ${jobs.size} converted, ${reused} reused; ${files.length} HEIC sources. Originals unchanged.`)
  return { converted: jobs.size, reused, sources: files.length, changed, manifestPath }
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  prepareArt().catch((error) => { console.error(error.message); process.exitCode = 1 })
}
