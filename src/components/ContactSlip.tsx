import { site } from '../data/site'

export function ContactSlip() {
  return (
    <aside className="contact-pocket" aria-label="Contact and résumé" data-no-navigation>
      <div className="contact-slip">
        {site.email
          ? <a href={`mailto:${site.email}`}><span>Say hello ↗</span><span className="contact-email">{site.email}</span></a>
          : <span className="unconfigured-contact">Say hello <small>Email to come</small></span>}
        {site.resumeUrl
          ? <a href={site.resumeUrl}>Résumé ↗</a>
          : <span className="unconfigured-contact">Résumé <small>Coming soon</small></span>}
      </div>
      <span className="pocket-front" aria-hidden="true" />
    </aside>
  )
}
