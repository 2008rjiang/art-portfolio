import type { BookPagePlan, BookSection } from '../../data/bookLayout'
import type { CSSProperties } from 'react'
import { site } from '../../data/site'
import { Artwork } from '../Artwork'
import { AboutCard } from '../AboutCard'
import { BotanicalDoodle } from '../Decorations'
import { PaperNote } from '../PaperNote'

function WelcomePage() {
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
    <PaperNote className="welcome-note" graph><p className="welcome-introduction">{site.introduction}</p><span className="welcome-greeting handwritten">{site.welcome}</span></PaperNote>
    <AboutCard />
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
  return <div className={`art-composition ${plan.section}-composition ${studies ? 'studies-composition' : 'feature-composition'} composition-${plan.composition ?? 'feature'}`}>
    <header className={`page-heading ${plan.headingStyle === 'context' ? 'context-heading' : 'primary-heading'}`}>
      <h2 className={plan.headingStyle === 'context' ? 'sr-only' : undefined}>{plan.heading}</h2>
      <span className="page-years">{plan.yearLabel}</span>
    </header>
    <div className="composed-artworks" style={plan.columnWeights ? { '--art-columns': plan.columnWeights.map((weight) => `${weight}fr`).join(' ') } as CSSProperties : undefined}>
      {plan.artworkIds.map((id) => <Artwork key={id} id={id} className="taped" />)}
    </div>
    {plan.note && <p className="handwritten margin-note">{plan.note}</p>}
  </div>
}

export function BookPage({ plan, side }: { plan: BookPagePlan; side: number; onSelect: (section: BookSection) => void }) {
  return <section className={`book-page page-${side === 0 ? 'left' : 'right'} page-${plan.kind}`} data-page-id={plan.id} aria-hidden={plan.kind === 'verso' ? true : undefined} aria-label={plan.kind === 'welcome' ? 'Welcome to Rachel’s sketchbook' : plan.kind === 'collage' ? 'Collected illustrations' : `${plan.heading}, ${plan.yearLabel}`}>
    {plan.kind === 'verso' ? null : plan.kind === 'welcome' ? <WelcomePage /> : plan.kind === 'collage' ? <CollectedPage artworkIds={plan.artworkIds} /> : <ArtworkPage plan={plan} />}
  </section>
}
