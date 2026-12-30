import { site } from '../../data/site'

export function AboutPanel({ onClose }: { onClose: () => void }) {
  return <section className="about-panel overlay-paper" aria-labelledby="about-title">
    <header className="about-header"><span className="eyebrow">A LITTLE ABOUT ME</span><button type="button" className="paper-control" data-dialog-focus onClick={onClose}>Close About <span aria-hidden="true">×</span></button></header>
    <div className="about-content">
      {site.portrait && <img className="about-portrait" src={site.portrait.src} alt={site.portrait.alt} />}
      <h2 id="about-title">{site.name}</h2>
      <p className="about-bio">{site.bio}</p>
      {site.funFacts.length > 0 && <ul className="about-facts" aria-label="A few things about Rachel">{site.funFacts.slice(0, 3).map((fact) => <li key={fact}>{fact}</li>)}</ul>}
      {(site.email || site.resumeUrl) && <nav className="about-contact" aria-label="Contact and résumé">
        {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
        {site.resumeUrl && <a className="paper-control" href={site.resumeUrl}>View résumé <span aria-hidden="true">↗</span></a>}
      </nav>}
    </div>
  </section>
}
