import { site } from '../data/site.ts'

type MetadataTag = { tag: string; attrs?: Record<string, string>; children?: string; injectTo: 'head' }
type DeploymentEnvironment = { SITE_URL?: string; VERCEL_PROJECT_PRODUCTION_URL?: string; VERCEL_URL?: string }

/** Only these public deployment URLs reach HTML; no other environment values are serialized. */
export function siteMetadata(environment: DeploymentEnvironment): MetadataTag[] {
  const host = environment.VERCEL_PROJECT_PRODUCTION_URL || environment.VERCEL_URL
  const configured = environment.SITE_URL || (host ? `https://${host}` : undefined)
  let base: URL | undefined
  if (configured) {
    base = new URL(configured)
    if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash || /^(localhost|127\.|\[::1\])/.test(base.hostname)) {
      throw new Error('SITE_URL must be a public HTTPS URL without credentials, query parameters or a fragment.')
    }
    if (!base.pathname.endsWith('/')) base.pathname += '/'
  }
  const title = `${site.name} | ${site.tagline}`
  const image = base ? new URL(site.sharing.image.slice(1), base).href : site.sharing.image
  const meta = (attribute: 'name' | 'property', key: string, content: string): MetadataTag => ({ tag: 'meta', attrs: { [attribute]: key, content }, injectTo: 'head' })
  return [
    { tag: 'title', children: title, injectTo: 'head' },
    meta('name', 'description', site.sharing.description),
    meta('name', 'author', site.name),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', `${site.name} Art Portfolio`),
    meta('property', 'og:title', title),
    meta('property', 'og:description', site.sharing.description),
    ...(base ? [meta('property', 'og:url', base.href)] : []),
    meta('property', 'og:image', image),
    meta('property', 'og:image:type', 'image/jpeg'),
    meta('property', 'og:image:width', '1440'),
    meta('property', 'og:image:height', '900'),
    meta('property', 'og:image:alt', site.sharing.imageAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', site.sharing.description),
    meta('name', 'twitter:image', image),
    meta('name', 'twitter:image:alt', site.sharing.imageAlt),
  ]
}
