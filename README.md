# art-portfolio

Rachel Jiang’s personal art portfolio, presented as a green cloth sketchbook on a forest-green desk. This React + TypeScript + Vite app has a layered opening spread, two paintings spreads, and a sketches spread, integrating all 11 imported works. The opening bio pocket, clickable notebook progress, All works filters, and shared artwork viewer use the existing viewport sizing, sheet-turn engine, horizontal wheel navigation, and individual phone pages.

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
| `src/data/bookLayout.ts` | Reading order, desktop spread compositions, contextual headings, optional margin notes, phone pages, and section destinations |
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

Edit **`src/data/site.ts`** to customize About Rachel. `bio` and `funFacts` have short editable starter copy using only supplied facts. `portrait` accepts `{ src, alt }`, or `null`. `email` and `resumeUrl` also remain `null` until supplied; their elements stay hidden. Configured contact actions appear directly in About, with a selectable email/mail link and an ordinary View résumé link. No dummy destinations, pending labels, or placeholder portrait are published. Verification with actual contact assets and clipboard copying remain future work.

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

Home, exactly two protruding section tabs, previous/next buttons, and Arrow Left/Right, Home, and End keys work. The original layered name card, clip/tape, graph-paper note, handwriting, and three-artwork collage are retained. A ruled About Rachel card protrudes from a curved olive paper pocket, with the cat on its front; hover/keyboard focus lifts the button. The two large numbered section cards remain removed. Section navigation stays on the side tabs, with subtle paper-color active states and visible keyboard focus. Keyboard page shortcuts ignore focused controls, contact content, modifiers, and selected text. The hint reads “Scroll to turn pages”.

The book has **4 desktop spreads / 13 phone pages**. Desktop paintings use 2/3/2/2-work compositions across four physical pages: a stacked portrait/landscape pair, an asymmetric three-piece group, staggered portraits, and a tall portrait pair. The two detailed sketches retain one page each. Smaller headings, thin proportionate mounts, compact captions and tighter margins leave more room for actual images. Most images are larger than before; former full-page paintings share space at a smaller but readable size. No interior artwork is duplicated, and source reading order is preserved. Phones retain one artwork per page rather than shrinking these desktop groups.

Desktop progress has one keyboard-accessible segment per **actual desktop spread in `bookLayout.ts`**, with “Spread X of Y” and a confirmed-position highlight. Segment activation requests a jump through the existing engine; segments lock during turns. A bounded horizontally scrollable strip accommodates future reading-plan growth without widening the controls. The previous/progress/next group stays compact; phone controls retain the individual-page counter.

Desktop horizontal wheel/trackpad bursts request one complete turn; a 260 ms quiet gap re-arms the gesture. Artwork buttons explicitly allow that wheel/swipe navigation; other buttons/links, contact, selection, and browser zoom retain their protections. Artwork activation opens the viewer and never requests a turn. Phone touch swipes retain their existing single owner. Requests received during a 720 ms turn are ignored, with no queue. Navigation counters and active sections update only when the engine confirms completion.

## All works and artwork viewer

All works opens one vertically scrollable paper panel above the book, with one entry per active artwork ID. Section (All / Paintings / Sketches), relevant Medium choices, Year (All years, confirmed numeric years, and Undated when applicable), and Order controls live only in this panel. Newest first is the default; Oldest first reverses dated year groups. Undated works stay last in both directions, and equal years retain source ordering. Incompatible medium choices reset to All on a section change. Reset filters, a result count, and an empty-state reset are available.

`normalizeMedium` in `src/lib/collection.ts` is the single conservative medium helper. It trims whitespace/case and recognizes Oil, Acrylic, Charcoal, Pencil, and Graphite pencil, optionally followed by “on canvas/paper/board/wood/linen/panel”. Thus “Oil on canvas”, “Acrylic”, “Charcoal on paper”, and “Graphite pencil” map to confirmed categories. Mixed, compound, ambiguous, and unknown labels remain accessible under All; filenames are never used to guess a medium. Filter choices derive from current artwork records.

Book artwork figures and collection entries open the same viewer. It shows a fully fitted image, its display label, and only available metadata/notes/process images. Previous/next stops at the ends of the filtered/sorted collection order when opened from All works, or the original section order when opened from the book. Collection changes never rebuild/reorder the notebook or change its reading position/progress. Zoom ranges from fitted size to 3× that fitted size, with native scrolling for inspection, zoom-out and Fit image controls. A new artwork starts fitted again. Proportionate book mounts follow the complete fitted image with a modest border and captions directly beneath.

The gallery uses natural-ratio images in a responsive 4/3/2/1-column grid. A local ResizeObserver measures each card into one-pixel row spans, keeping vertical and horizontal spacing consistent without blank fixed-ratio mounts. Source, keyboard, and filtered viewer ordering remain unchanged in the DOM. The observer disconnects when the panel hides/unmounts and measures again after filters or resizing.

A single native modal dialog switches between About, index, and detail views; dialogs never nest. About animates forward from its trigger for 300 ms, or opens immediately with reduced motion. Its labeled close button, Escape, and backdrop dismiss it and restore trigger focus. The phone About card has internal scrolling. Close/Escape from index details restores the exact filters, ordering, collection scroll and activating entry. Close/Escape from book details returns to the same confirmed book position and activating artwork button. Back to book exits both collection/detail views. Focus stays in the active dialog; the scene is inert and book keyboard/wheel requests are paused. Opening an overlay during a turn cancels that unfinished request and retains the last confirmed reading anchor. Document scroll is locked only while the modal is open and restored afterward.

Resizing preserves the confirmed page/artwork anchor. Resizing during a turn cancels that unfinished request and restores the confirmed page. Reduced-motion navigation is immediate; enabling reduced motion during a turn completes it immediately. If Web Animations is unavailable, navigation also remains immediate and usable.

Desktop sizing uses both dimensions of the available stage after reserving header, controls, footer, frame thickness, and tab space. No document overflow is hidden. Below 700 CSS px in desktop height, the scene allows normal vertical scrolling rather than making the book text increasingly small. Resting pages and moving sheets have separate clipped viewports. The stationary ribbon is their sibling, above resting paper and below turning paper; its top anchor stays outside the turn clipping. The binding remains above these layers. No ribbon is attached to a moving face or hidden for animation.

## Page-turn engine decision

Evaluated **StPageFlip / `page-flip` 2.0.7** against its [official documentation](https://nodlik.github.io/StPageFlip/) and [source/API](https://github.com/Nodlik/StPageFlip). Its HTML loading, open-spread pairing, and imperative turns are suitable, but its unmodified cleanup fails the remount requirement: Chrome instrumentation observed rendering callbacks, one uncancelled animation frame, and a resize listener after `destroy()` with library gestures disabled. The root node is also removed by `destroy()`. See the evaluation in `docs/PROGRESS.md`.

The permitted fallback is an HTML sheet rotating around the gutter, with the outgoing right page and incoming left page paired as front/back (reversed for backward turns). The cover, binding, cord, and tabs stay fixed. Phone turns reveal the next single page; the sheet's verso is blank ivory. This is a **planar 3D hinge turn with shading, not a flexible page curl**. It uses native Web Animations and adds no runtime dependency. The adapter boundary remains replaceable if a lifecycle-safe curl engine is approved later.

A closed-cover introduction, broader phone/tablet viewer refinements, further decorative polish, image optimization, final caption/contact confirmation, and clipboard copying remain deferred. See `docs/DESIGN_BRIEF.md` and `docs/PROGRESS.md` for validation and limitations. Nothing has been deployed.
