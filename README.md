# art-portfolio

Rachel Jiang’s personal art portfolio, presented as a green cloth sketchbook on a forest-green desk. This React + TypeScript + Vite app has a layered opening spread, three chronological paintings spreads, and a Drawings spread, integrating all 11 imported works. The opening bio pocket, clickable notebook progress, All works filters, and shared artwork viewer use the existing viewport sizing, sheet-turn engine, horizontal wheel navigation, and individual phone pages.

## Local preview

Use Node 24 LTS (`.nvmrc` records the validated version) and npm:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. For a production preview, run `npm run build` then `npm run preview` and open the URL it prints.

This workspace also has an **ignored, local portable Node 24.24.0** because Node was not installed on PATH. In PowerShell, you can use it without a system installation:

```powershell
$env:Path = "$PWD\.tools\node-v24.24.0-win-x64;$env:Path"
npm.cmd run dev
```

The portable runtime is only a local convenience; `.tools/` is not part of the project or a fresh clone.

## Content and appearance

| File | What to edit |
| --- | --- |
| `src/data/artworks.ts` | Stable artwork IDs, local image paths, captions, intrinsic dimensions, alt text, and sample status |
| `src/data/bookLayout.ts` | Sort-before-pagination reading plan, desktop compositions, year labels, phone pages, section destinations, and shared homepage featured IDs |
| `src/data/sections.ts`, `src/lib/artworkOrder.ts` | Visible section labels and stable chronological ordering without changing source data |
| `src/data/site.ts` | Single profile source: name, bio, up to three facts, optional portrait/alt, email, résumé URL, opening copy, and internal prototype status |
| `src/styles.css` | Palette, fonts, desk, global controls, and responsive scene layout |
| `src/styles/book.css` | Book materials, page layouts, paper layers, artwork placement, and phone page styling |
| `src/components/book/BookPage.tsx` | Opening composition and reusable page content |
| `src/components/book/BookEngine.tsx` | Sheet turns, front/back pairing, animation confirmation/cancellation, and input listeners |
| `src/lib/bookGestures.ts` | Wheel-burst normalization/gating and swipe intent thresholds |
| `src/components/overlays/` | One modal host for About, collection/filter panel, and shared detail/zoom viewer |
| `src/lib/collection.ts`, `src/lib/overlayState.ts` | Stable filtered ordering and overlay/context transitions |
| `src/styles/overlays.css` | Cream-paper index/viewer composition based on references D and E |

See `docs/ARTWORK_IMPORTS.md` for the original import inventory and `docs/CONTENT_TEMPLATE.md` for maintenance instructions. **Current `src/data/artworks.ts` is authoritative**, including Rachel’s populated medium/year records, titles, and optional fields; import documents are historical, not a replacement data source. Supplied JPEG originals are unchanged. Unknown physical sizes and unavailable notes remain omitted. All 11 works are accessible from the book and index. Retained SVG development illustrations remain separate from the active portfolio. Provisional/sample status stays in data and documentation rather than repeated public labels.

Edit **`src/data/site.ts`** to customize About Rachel. `bio` and `funFacts` have short editable copy using supplied facts. `portrait` accepts `{ src, alt }`, or `null`. Email, portrait and résumé elements render only when configured; null values remain hidden. Configured contact actions appear directly in About, with a selectable email/mail link and an ordinary View résumé link. No dummy destinations, pending labels, or placeholder portrait are published. This refinement leaves the existing homepage composition, pocket/profile content and artwork files untouched.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
npm test
npm run test:browser
```

The state/gesture tests use Node’s built-in test runner. Playwright checks run headless against installed Google Chrome; install Chrome if it is absent. The configuration starts the local Vite server automatically or reuses the running local preview. Browser screenshots and reports stay in ignored `test-results/`. The lifecycle fixture is development test code and is excluded from the production build.

## Prototype scope

Home, exactly two protruding section tabs (Paintings and Drawings), previous/next buttons, and Arrow Left/Right, Home, and End keys work. The original layered name card, clip/tape, graph-paper note, handwriting, and three-artwork collage are retained. A ruled About Rachel card protrudes from a curved olive paper pocket, with the cat on its front; hover/keyboard focus lifts the button. The two large numbered section cards remain removed. Section navigation stays on the side tabs, with subtle paper-color active states and visible keyboard focus. Keyboard page shortcuts ignore focused controls, contact content, modifiers, and selected text. The hint reads “Scroll sideways or use the arrows.” The All works button opens an internal overlay and has no external-link arrow.

The book has **5 desktop spreads / 13 phone pages**. `buildReadingPlan` sorts the complete Paintings and Drawings sections by confirmed year, newest first, **before** pagination. Equal years retain source order; undated works follow dated works in their original relative order. No months/days, filenames, upload dates or timestamps are used. The newest two paintings get a full page each; subsequent chronological neighbors use balanced paired layouts, with the older landscape studies stacked together. Drawings retain a full page each. Current painting page counts are **1 / 1 / 2 / 2 / 2 / 1**. Phones retain one artwork per page in the same chronological section order. Every interior artwork appears once.

The source array in `artworks.ts` remains unchanged; it is now the tie-break order and the stable remainder for Featured first. Its older source-order comment predates chronological notebook pagination. Changing a confirmed year affects the derived notebook plan after reload. Homepage featured IDs/order remain exempt and unchanged. Visible Drawings labels use the compatible internal `sketches` key. Interior headings share one compact treatment with year labels, one visible section heading per spread, and readable title/metadata text; generic subtitles were removed.

Desktop progress has one keyboard-accessible segment per **actual desktop spread in `bookLayout.ts`**, with “Spread X of Y” and a confirmed-position highlight. Segment activation requests a jump through the existing engine; segments lock during turns. A bounded horizontally scrollable strip accommodates future reading-plan growth without widening the controls. The previous/progress/next group stays compact; phone controls retain the individual-page counter.

Desktop horizontal wheel/trackpad bursts request one complete turn; a 260 ms quiet gap re-arms the gesture. Artwork buttons explicitly allow that wheel/swipe navigation; other buttons/links, contact, selection, and browser zoom retain their protections. Artwork activation opens the viewer and never requests a turn. Phone touch swipes retain their existing single owner. Requests received during a 720 ms turn are ignored, with no queue. Navigation counters and active sections update only when the engine confirms completion.

## All works and artwork viewer

All works opens one vertically scrollable paper panel above the book, with a compact header and one entry per active artwork ID. Section (All / Paintings / Drawings), relevant Medium choices, Year (All years, confirmed numeric years, and Undated when applicable), and Order controls live only in this panel. **Featured first is the default**: the homepage’s existing featured IDs/order, followed by remaining records in stable source order, with no duplicates. Newest first and Oldest first remain available; both put undated works last and retain equal-year source order. Incompatible medium choices reset to All on a section change. Reset restores All sections/media/years and Featured first.

`normalizeMedium` in `src/lib/collection.ts` trims/collapses whitespace and lowercases comparison keys **only**. Every nonempty recorded label is offered, including Mixed Media. Display metadata is never overwritten, supports are not stripped, and no category or filename inference is applied. Thus Oil and Oil on canvas remain separate labels; casing/whitespace variants of either match together. Relevant options derive from current section records and reset correctly when switching sections.

Book artwork figures and collection entries open the same viewer. It shows a fully fitted image, its unchanged title, and only available metadata/notes/process images. A narrow information column gives images more space when only basic metadata is available; existing notes/process material get a wider scrollable information area. Mounting is restrained and metadata remains readable. Previous/next stops at the ends of the filtered/sorted gallery order when opened from All works, or the notebook’s chronological section order when opened from the book. Collection changes never rebuild/reorder the notebook or change its reading position/progress. Zoom ranges from fitted size to 3×, with native scrolling, zoom-out and Fit image controls. A new artwork starts fitted again.

The gallery uses natural-ratio images in a responsive 4/3/2/1-column grid. A local ResizeObserver measures each card into one-pixel row spans, keeping vertical and horizontal spacing consistent without blank fixed-ratio mounts. Source, keyboard, and filtered viewer ordering remain unchanged in the DOM. The observer disconnects when the panel hides/unmounts and measures again after filters or resizing.

A single native modal dialog switches between About, index, and detail views; dialogs never nest. About animates forward from its trigger for 300 ms, or opens immediately with reduced motion. Its labeled close button, Escape, and backdrop dismiss it and restore trigger focus. The phone About card has internal scrolling. **Back to All Works**, Close, and Escape from gallery details restore the exact filters, ordering, collection scroll and activating entry. Gallery Back to book returns to the notebook. Book-origin details use Back to book, Close, or Escape to return to the same confirmed spread and activating artwork. Focus stays in the active dialog; the scene is inert and book keyboard/wheel requests are paused. Opening an overlay during a turn cancels that unfinished request and retains the last confirmed reading anchor. Document scroll is locked only while the modal is open and restored afterward.

Resizing preserves the confirmed page/artwork anchor. Resizing during a turn cancels that unfinished request and restores the confirmed page. Reduced-motion navigation is immediate; enabling reduced motion during a turn completes it immediately. If Web Animations is unavailable, navigation also remains immediate and usable.

Desktop sizing uses both dimensions of the available stage after reserving header, controls, footer, frame thickness, and tab space. No document overflow is hidden. Below 700 CSS px in desktop height, the scene allows normal vertical scrolling rather than making the book text increasingly small. Resting pages and moving sheets have separate clipped viewports. The stationary ribbon is their sibling, above resting paper and below turning paper; its top anchor stays outside the turn clipping. The binding remains above these layers. No ribbon is attached to a moving face or hidden for animation.

## Page-turn engine decision

Evaluated **StPageFlip / `page-flip` 2.0.7** against its [official documentation](https://nodlik.github.io/StPageFlip/) and [source/API](https://github.com/Nodlik/StPageFlip). Its HTML loading, open-spread pairing, and imperative turns are suitable, but its unmodified cleanup fails the remount requirement: Chrome instrumentation observed rendering callbacks, one uncancelled animation frame, and a resize listener after `destroy()` with library gestures disabled. The root node is also removed by `destroy()`. See the evaluation in `docs/PROGRESS.md`.

The permitted fallback is an HTML sheet rotating around the gutter, with the outgoing right page and incoming left page paired as front/back (reversed for backward turns). The cover, binding, cord, and tabs stay fixed. Phone turns reveal the next single page; the sheet's verso is blank ivory. This is a **planar 3D hinge turn with shading, not a flexible page curl**. It uses native Web Animations and adds no runtime dependency. The adapter boundary remains replaceable if a lifecycle-safe curl engine is approved later.

A closed-cover introduction, broader phone/tablet viewer refinements, further decorative polish, image optimization, final caption/contact confirmation, and clipboard copying remain deferred. See `docs/DESIGN_BRIEF.md` and `docs/PROGRESS.md` for validation and limitations. Nothing has been deployed.
