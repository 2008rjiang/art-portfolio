import type { BookPagePlan, BookSection } from '../../data/bookLayout'
import { site } from '../../data/site'
import { artworks } from '../../data/artworks'
import { Artwork } from '../Artwork'
import { ContactSlip } from '../ContactSlip'
import { BotanicalDoodle, CatDoodle, PencilDoodle } from '../Decorations'
import { PaperNote } from '../PaperNote'

function WelcomePage({ onSelect }: { onSelect: (section: BookSection) => void }) {
  const painting = artworks.find((artwork) => artwork.section === 'paintings')!
  const sketch = artworks.find((artwork) => artwork.section === 'sketches')!
  return <div className="welcome-composition">
    <div className="welcome-backing kraft-paper" aria-hidden="true" />
    <div className="tracing-sheet" aria-hidden="true"><BotanicalDoodle /></div>
    <PaperNote className="identity-note">
      <span className="paperclip" aria-hidden="true" />
      <span className="tape tape-rust" aria-hidden="true" />
      <h1>{site.name.split(' ').map((part) => <span key={part}>{part}</span>)}</h1>
      <p className="identity-tagline">{site.tagline}</p>
      <span className="pencil-underline" aria-hidden="true" />
    </PaperNote>
    <nav className="section-cards" aria-label="Explore the sketchbook">
      <button className="section-card" onClick={() => onSelect('paintings')}>
        <img src={painting.image} alt="" />
        <span className="section-number">01</span>
        <span className="section-card-copy"><strong>Paintings</strong><span>Colour, light &<br />everyday things.</span></span>
        <span className="section-arrow" aria-hidden="true">⟶</span>
      </button>
      <button className="section-card" onClick={() => onSelect('sketches')}>
        <img src={sketch.image} alt="" />
        <span className="section-number">02</span>
        <span className="section-card-copy"><strong>Sketches</strong><span>Studies, ideas &<br />process work.</span></span>
        <span className="section-arrow" aria-hidden="true">⟶</span>
      </button>
    </nav>
    <PaperNote className="welcome-note" graph><span>{site.welcome}</span><span className="pencil-underline" aria-hidden="true" /></PaperNote>
    <ContactSlip />
    <CatDoodle />
  </div>
}

function CollectedPage({ artworkIds }: { artworkIds: readonly string[] }) {
  return <div className="collage-composition">
    <div className="collage-graph graph-paper" aria-hidden="true" />
    <div className="collage-tracing" aria-hidden="true"><BotanicalDoodle /></div>
    <div className="collage-green" aria-hidden="true" />
    <Artwork id={artworkIds[0]} preview className="collage-feature taped" />
    <Artwork id={artworkIds[1]} preview className="collage-portrait" />
    <Artwork id={artworkIds[2]} preview className="collage-small" />
    <p className="handwritten collage-note">a few things to<br />pause and look at <span className="rust-star" aria-hidden="true">☆</span></p>
  </div>
}

function ArtworkPage({ plan }: { plan: BookPagePlan }) {
  const studies = plan.kind === 'studies'
  return <div className={`art-composition ${plan.section}-composition ${studies ? 'studies-composition' : 'feature-composition'}`}>
    <header className={`page-heading ${plan.headingStyle === 'context' ? 'context-heading' : 'paper-note'}`}>
      <div><h2>{plan.heading}</h2><span className="eyebrow">{plan.section === 'paintings' ? 'COLOUR & LIGHT' : 'STUDIES & OBSERVATIONS'}</span></div>
      {plan.headingStyle !== 'context' && <><PencilDoodle /><span className="tape" aria-hidden="true" /></>}
    </header>
    <div className="art-backing kraft-paper" aria-hidden="true" />
    <div className="art-backing-secondary paper-note" aria-hidden="true" />
    <div className="art-tracing" aria-hidden="true"><BotanicalDoodle /></div>
    <div className="composed-artworks">
      {plan.artworkIds.map((id) => <Artwork key={id} id={id} className="taped" />)}
    </div>
    {plan.note && <p className="handwritten margin-note">{plan.note}</p>}
  </div>
}

export function BookPage({ plan, side, onSelect }: { plan: BookPagePlan; side: number; onSelect: (section: BookSection) => void }) {
  return <section className={`book-page page-${side === 0 ? 'left' : 'right'} page-${plan.kind}`} data-page-id={plan.id} aria-label={plan.kind === 'welcome' ? 'Welcome to Rachel’s sketchbook' : plan.kind === 'collage' ? 'Collected illustrations' : `${plan.heading}: ${plan.artworkIds.length > 1 ? 'studies' : 'featured artwork'}`}>
    {plan.kind === 'welcome' ? <WelcomePage onSelect={onSelect} /> : plan.kind === 'collage' ? <CollectedPage artworkIds={plan.artworkIds} /> : <ArtworkPage plan={plan} />}
  </section>
}
