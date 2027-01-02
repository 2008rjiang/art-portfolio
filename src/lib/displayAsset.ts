import manifest from '../generated/art-assets.json' with { type: 'json' }

type PreparedAsset = { display: string; width: number; height: number }
const assets: Record<string, PreparedAsset> = manifest.assets

/** Source paths stay authoritative in artwork data; only rendering uses this manifest. */
export function displayAsset(source: string, width: number, height: number) {
  let pathname = source.split(/[?#]/, 1)[0]
  try { pathname = decodeURIComponent(pathname) } catch { /* Keep malformed URLs identifiable in diagnostics. */ }
  const prepared = assets[pathname]
  if (prepared) return { src: prepared.display, width: prepared.width, height: prepared.height }
  // Never ask a browser to decode an unprepared HEIC (including optional images).
  return { src: /\.hei[cf]$/i.test(pathname) ? undefined : source, width, height }
}
