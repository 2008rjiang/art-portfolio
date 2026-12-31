# Art portfolio design brief

## Purpose
Show Rachel Jiang's traditional paintings and sketches to recruiters following a resume link. Visitors should quickly understand the media, see recent work, and find contact information. The portfolio can later become the art section/front door of a larger personal website.

## Approved experience
- Latest reference authority: `references/01-opening.png` for the layered journal composition, plus `07-home-pocket-bio.png` for the lower-left pocket only. Keep the original right-hand collage and omit the two numbered navigation cards. `02-paintings.png` and `03-sketches.png` guide materials; the latest request authorizes denser, larger-art compositions. `04-all-works.png` and `05-artwork-detail.png` guide the working overlays.
- Landing: a quiet top-down forest-green desk with a large **already-open** green clothbound sketchbook matching the opening reference. A closed cover and opening movement may be considered in a later milestone; they are not the current landing requirement.
- Desktop: the desk, spine, and book stay anchored; deliberate horizontal scrolling triggers physical-looking page turns. The book itself does not slide sideways.
- Phone: one readable page at a time; swipe sideways to turn pages. Do not shrink the desktop spread to phone width.
- Exactly two artwork section tabs: Paintings and Drawings. Preserve the internal `sketches` key and existing artwork IDs.
- Within each notebook section, sort confirmed years newest first before pagination. Preserve tied-year and undated relative order, with undated works last. The homepage’s existing featured collage stays unchanged and exempt.
- Each artwork has a stable ID, display label and useful alt text; show medium, size, year and notes only when supplied/verified.
- Desktop compositions vary: large paintings and occasional clusters of smaller sketches.
- A ruled About Rachel button protrudes from an olive paper pocket. It opens the shared accessible profile dialog; configured email/résumé actions live there, with unavailable fields hidden. Profile content is in `src/data/site.ts`.
- Small visible previous/next buttons and keyboard controls provide alternatives to gestures.
- All works opens a vertically scrollable natural-ratio index with section, relevant medium, year, ordering, reset, and result-count controls. Artwork activation opens the shared detail viewer with available metadata, optional supplied notes/process material, bounded previous/next navigation, and working zoom/fit. Closing restores book/index context.

## Current prototype (milestones 1–3)
- React + TypeScript + Vite with plain CSS, preserving the existing repository and README.
- Nine desktop spreads: unchanged opening, four Paintings spreads and four Drawings spreads. Small consecutive-ID overrides pair landscapes vertically, vary comparison column widths by proportions, and compact older studies while retaining established large pages. All 24 originals and metadata remain intact; phones retain their existing individual pages in the same chronological section order.
- Working Home, Paintings, Drawings, direct progress segments, previous/next buttons, and keyboard navigation. Exactly two artwork tabs; active paper color replaces the earlier rust selection stroke. The two large opening section cards stay removed.
- Phone uses readable single pages and previous/next controls; separate artwork pages replace desktop clusters. A canonical page anchor survives resizing without resetting reading position.
- Milestone 2 adds width/height-aware sizing, physical-looking HTML sheet turns, deliberate horizontal wheel/trackpad bursts, and single-owner phone swipes. The book starts open. StPageFlip 2.0.7 failed the cleanup evaluation; the approved fallback path uses paired 3D HTML sheet faces with a fixed gutter, not flexible curling. See README and PROGRESS for the specific blocker.
- One authoritative confirmed page anchor drives all controls. Animation completion confirms changes. Busy requests are dropped; resizing cancels an unfinished turn and retains the confirmed anchor. Reduced motion navigates immediately.
- Reserve header, navigation, footer, frame thickness, and protruding tabs when sizing the scene. Ordinary desktop sizes fit fully; desktop windows shorter than 700 CSS px scroll normally to retain readable proportions.
- Interior spreads use consistent compact section headings and helpful year labels, one visible section heading per spread, readable metadata, narrow image-proportionate borders, and balanced chronological groupings. Remove generic subtitles. Phone pages retain full section context. Prototype/provisional status stays in data/documentation. Leave the homepage composition, About pocket/profile, source artwork files and missing content alone.
- All works defaults to Featured first using the unchanged homepage selection/order, then remaining records newest to oldest, stable within matching years and undated last, with no duplicates. Newest/Oldest remain separate gallery choices; recorded medium labels, including Mixed Media, derive from actual nonempty metadata and match by whitespace/case. Gallery detail navigation follows its current results and Back to All Works restores gallery context. Notebook details follow chronological section order and return to the same spread.
- Milestone 3 prioritizes desktop functionality: single-dialog index/detail views, preserved filters/scroll/focus, inactive background book, and consistent cancel-on-open behavior during unfinished turns. Artwork buttons permit horizontal wheel/swipe gestures when overlays are closed; ordinary controls/contact/selection/zoom remain protected.
- Imported JPEGs remain unchanged. Current populated `src/data/artworks.ts` is authoritative; never overwrite its supplied media/years/optional fields from historical import documents. Do not invent missing metadata. Development SVGs remain separate from the active portfolio. Complete images retain their proportions and reserved caption space.
- A closed-cover introduction, broader phone/tablet viewer improvements, final metadata/contact confirmation, optimization and further decorative polish remain future work. The stationary bookmark sits above resting pages and below the clipped turning sheet, with its anchor outside turn clipping.
- Keep the page rendering boundary in `src/components/book/BookEngine.tsx`; content remains semantic HTML independent of future engine internals.
- Keep identity/contact, artwork metadata, and page compositions in separate data files. Do not treat concept/reference images or retained development samples as Rachel's original work.

## Materials and mood
Realistic paper and cloth with hand-drawn details. Lightly used: fresh warm cream pages, neat cloth, small pieces of tape, and pencil traces. Playful, warm, tactile, slightly mischievous. No heavily aged parchment, stains, extensive fraying, or antique treatment.

Palette tuned against the latest references (still adjustable with real artwork):
- desk: #26372b
- cloth cover: #46502f
- warm ivory paper: #f0e3cc, with note paper #f8eedb
- dark green serif headings/ink: #233021
- kraft: #c5a271; restrained rust-red: #a8492c
- muted sage active tabs: #d5d5a9

Green belongs primarily to desk and cover. Interior pages stay warm ivory with readable dark ink. The latest reference's small rust-red tape/cord/pencil accents replace the older proposed bright lime treatment. Layered cream/kraft sheets, graph paper, translucent tracing sheets, clips, a paper contact pocket, and small pencil doodles provide the scrapbook character. Decorations stay around interior artwork margins.

## Personal touches
Short handwritten process notes, subtle tab/corner hover reactions, and optional small surprises when a doodle is clicked. Keep essential content visible without discovering a surprise. Handwriting is for notes; captions and contact use readable type.

## Presentation
Preserve full artwork proportions and colors. Use generous margins and large images. Keep decoration off the artwork. Make content real HTML with selectable text; references are visual guidance, not page-sized UI screenshots to display as the site.

## Animation scope
Current interaction: a deliberate horizontal gesture triggers one complete turn; another turn waits for both animation completion and a quiet gap after gesture momentum. Continuous one-to-one scrubbing and a flexible page curl remain separate capabilities to evaluate, not assumed. The current fallback is a complete planar sheet turn rather than a flexible curl.
Use one animation owner for cover and pages where practical. Isolate the book engine so it can be replaced without rewriting content.
For reduced-motion preference, provide immediate page changes or a readable simple gallery using the same content.

## Input behavior
- Interpret intentional horizontal wheel/trackpad gestures only within the active book area.
- Test ordinary mouse controls too; arrows and keyboard must always work.
- Avoid intercepting browser zoom or text selection.
- Ignore gestures starting on contact links, interactive controls, open artwork details, and selectable notes as appropriate.
- Avoid duplicated touch recognition between a library and custom input code.
- Selecting/copying email and clicking Resume must never turn a page.

## Avoid
Purple-blue gradients; glowing/glassy cards; generic centered welcome hero; three-column feature grids; emoji icons; floating blobs; excessive props; oversaturated stationery competing with art; giant handwritten paragraphs; a browser-wide scroll trap.

## Content status
Actual artwork, captions, process notes, email, and the final resume PDF must be supplied/verified by Rachel. During development use labeled placeholders. Never treat the generated concept paintings, titles, or sample email as Rachel's real portfolio content.
