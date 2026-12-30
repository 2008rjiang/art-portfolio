# Art portfolio design brief

## Purpose
Show Rachel Jiang's traditional paintings and sketches to recruiters following a resume link. Visitors should quickly understand the media, see recent work, and find contact information. The portfolio can later become the art section/front door of a larger personal website.

## Approved experience
- Latest reference authority: `references/01-opening.png` (primary composition), `02-paintings.png`, and `03-sketches.png`. `04-all-works.png` and `05-artwork-detail.png` guide future overlays. These and the user's latest request supersede older closed-cover-first notes.
- Landing: a quiet top-down forest-green desk with a large **already-open** green clothbound sketchbook matching the opening reference. A closed cover and opening movement may be considered in a later milestone; they are not the current landing requirement.
- Desktop: the desk, spine, and book stay anchored; deliberate horizontal scrolling triggers physical-looking page turns. The book itself does not slide sideways.
- Phone: one readable page at a time; swipe sideways to turn pages. Do not shrink the desktop spread to phone width.
- Exactly two artwork section tabs: Paintings and Sketches.
- Within each section, group by year, newest first.
- Each artwork has title, medium, size, year, and useful alt text.
- Desktop compositions vary: large paintings and occasional clusters of smaller sketches.
- A plain-text contact note/bookmark contains the real email and a resume link. It remains easy to find, select, copy, and activate without triggering a turn.
- Small visible previous/next buttons and keyboard controls provide alternatives to gestures.
- Eventual: All works opens a vertically scrollable thumbnail index with section/year filters. Clicking an artwork opens a detail overlay with metadata, optional personal/process material, and previous/next artwork controls. Closing either overlay restores the same book position.

## Current milestone: styled, state-based prototype
- React + TypeScript + Vite with plain CSS, preserving the existing repository and README.
- One opening spread, one representative paintings spread, and one representative sketches spread.
- Working Home, Paintings, Sketches, opening section cards, previous/next buttons, and keyboard navigation. Exactly two artwork tabs.
- Phone uses readable single pages and previous/next controls; separate artwork pages replace desktop clusters. A canonical page anchor survives resizing without resetting reading position.
- Simple immediate state changes are intentional. No physical page curling, cover animation, wheel/trackpad/swipe recognition, All works, or artwork detail overlays in this milestone.
- Keep the page rendering boundary in `src/components/book/BookEngine.tsx`; content remains semantic HTML independent of future engine internals.
- Use explicitly labeled local illustration samples until real artwork is supplied. Keep identity/contact, artwork metadata, and page compositions in separate data files.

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
Future interaction milestone: a deliberate horizontal gesture triggers one complete turn; another turn waits for the previous animation and gesture momentum to finish. The current first milestone uses state-based changes only. Continuous one-to-one scrubbing of a flexible page curl is a separate capability to evaluate, not assumed.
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
