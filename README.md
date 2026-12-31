# art-portfolio

Rachel Jiang’s personal art portfolio, presented as a green cloth sketchbook on a forest-green desk. This React + TypeScript + Vite app has a layered opening spread and chronological Paintings and Drawings sections, integrating all 24 imported works. The opening bio pocket, clickable notebook progress, All works filters, and shared artwork viewer use the existing viewport sizing, sheet-turn engine, horizontal wheel navigation, and individual phone pages.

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

## HEIC display preparation

`npm run dev` and `npm run build` first run `npm run assets:prepare`. It scans `public/` for HEIC/HEIF sources, case-insensitively, and uses Windows WIC's installed **Microsoft HEIF Decoder** to produce full-resolution, quality-100 JPEG display copies. This decoder was exercised against all 23 current HEIC originals in this workspace. It applies EXIF orientation, converts embedded source color profiles to sRGB, and embeds the output profile. No artwork is resized, cropped, or optimized; originals stay unchanged. JPEG/PNG/WebP sources pass through unchanged.

For future additions, place the original under `public/art/paintings/` or `public/art/sketches/` and maintain its record in `src/data/artworks.ts`, retaining the original source URL and filename capitalization. Start/restart `npm run dev`, or run `npm run assets:prepare` explicitly if the preview is already running. Asset preparation does not create or rewrite artwork records. It also prepares optional process-image sources anywhere under `public/`.

Generated JPEGs live in `public/art/_display/`; `src/generated/art-assets.json` maps original URLs to those copies and their measured output dimensions. Source hashes and the conversion recipe determine collision-safe filenames. Valid outputs are reused after checksum/dimension validation; changed sources or invalid outputs regenerate. Repeated runs leave an unchanged manifest untouched. Spaces, parentheses, and Unicode filenames are supported. Generated files are excluded from source scanning and never become extra artworks.

Keep the manifest and generated JPEGs together when reviewing/committing or moving the project to another build host. A complete valid cache can be built on a non-Windows host without HEIC decoding. New or changed HEIC sources require preparation on Windows with its HEIF/HEVC decoder installed; missing/unsupported decoding fails with the affected source, rather than publishing browser-incompatible URLs. No new npm dependency is required.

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
| `src/components/DisplayImage.tsx`, `src/lib/displayAsset.ts`, `src/styles/images.css` | Shared prepared-source resolution, loading/failure states, and unchanged surface geometry |
| `scripts/prepare-art.mjs`, `scripts/convert-heic.ps1` | Cached full-resolution HEIC preparation with Windows decoding/color management |

See `docs/ARTWORK_IMPORTS.md` for the original import inventory and `docs/CONTENT_TEMPLATE.md` for maintenance instructions. **Current `src/data/artworks.ts` is authoritative**, including Rachel’s populated medium/year records, titles, and optional fields; import documents are historical, not a replacement data source. Supplied originals are unchanged. Unknown physical sizes and unavailable notes remain omitted. All 24 works are accessible from the book and index. The disabled gold self-portrait remains disabled; the deleted SVG samples are not restored. Provisional/sample status stays in data and documentation rather than repeated public labels.

Edit **`src/data/site.ts`** to customize About Rachel. `bio` and `funFacts` have short editable copy using supplied facts. `portrait` accepts `{ src, alt }`, or `null`. Email, portrait and résumé elements render only when configured; null values remain hidden. Configured contact actions appear directly in About, with a selectable email/mail link and an ordinary View résumé link. No dummy destinations, pending labels, or placeholder portrait are published. This refinement leaves the existing homepage composition, pocket/profile content and artwork files untouched.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
npm test
npm run test:browser
```

The state/gesture/asset tests use Node’s built-in test runner. Real decoder/orientation fixture tests run on Windows and skip on other hosts; cached-asset integrity/resolution checks run everywhere. Playwright checks run headless against installed Google Chrome; install Chrome if it is absent. The configuration starts the local Vite server automatically or reuses the running local preview. Browser screenshots and reports stay in ignored `test-results/`. Browser fixtures are development test code and are excluded from the production build.

## Prototype scope

Home, exactly two protruding section tabs (Paintings and Drawings), previous/next buttons, and Arrow Left/Right, Home, and End keys work. The original layered name card, clip/tape, graph-paper note, handwriting, and three-artwork collage are retained. A ruled About Rachel card protrudes from a curved olive paper pocket, with the cat on its front; hover/keyboard focus lifts the button. The two large numbered section cards remain removed. Section navigation stays on the side tabs, with subtle paper-color active states and visible keyboard focus. Keyboard page shortcuts ignore focused controls, contact content, modifiers, and selected text. The hint reads “Scroll sideways or use the arrows.” The All works button opens an internal overlay and has no external-link arrow.

The book currently has **9 desktop spreads / 26 phone pages**, derived from the reading plan. `buildReadingPlan` sorts complete Paintings and Drawings sections by confirmed year, newest first, **before** pagination. Equal years retain source order; undated works follow dated works in their original relative order. No months/days, filenames, upload dates or timestamps are used. Small explicit desktop overrides apply only when their complete ID sequence remains consecutive after sorting. The first two paintings retain their existing large pages, and The color of laughter gets a large page beside the two 2023 studies. Landscape pairs stack vertically, portrait comparisons use proportion-based column widths, and mixed comparisons use unequal columns with aligned image/caption baselines. The final two landscape oil studies share a page rather than making the last study a full-page feature.

Developed drawing pages retain their room. Six older exercises form three comparison pages; the final four share a spread, placing the two older busts near the binding for comparison and keeping the last car drawing paired. Desktop counts come from those plans; the progress strip's existing design is unchanged. Future odd page counts get a quiet paper verso instead of splitting an intentional study pair into oversized features. Phones retain their existing individual artwork pages and layout, in the same chronological section order. Every interior artwork appears once.

The source array in `artworks.ts` remains unchanged; it supplies the tie-break order for matching years in the notebook and gallery. Its older source-order comment predates chronological notebook pagination. Changing a confirmed year affects the derived notebook plan after reload; overrides never move a nonconsecutive work out of that order. Homepage featured IDs/order remain exempt and unchanged. Visible Drawings labels use the compatible internal `sketches` key. Interior headings share one compact treatment with year labels, one visible section heading per spread, and readable title/metadata text; generic subtitles were removed.

Desktop progress has one keyboard-accessible segment per **actual desktop spread in `bookLayout.ts`**, with “Spread X of Y” and a confirmed-position highlight. Segment activation requests a jump through the existing engine; segments lock during turns. All nine current segments fit simultaneously. Widths/gaps adapt, targets stay at least 24×32 CSS px, and larger future plans wrap into additional rows without scrollbars or clipped focus. The previous/progress/next group stays compact; phone controls retain the individual-page counter.

Desktop horizontal wheel/trackpad bursts request one complete turn; a 260 ms quiet gap re-arms the gesture. Artwork buttons explicitly allow that wheel/swipe navigation; other buttons/links, contact, selection, and browser zoom retain their protections. Artwork activation opens the viewer and never requests a turn. Phone touch swipes retain their existing single owner. Requests received during a 720 ms turn are ignored, with no queue. Navigation counters and active sections update only when the engine confirms completion.

## All works and artwork viewer

All works opens one vertically scrollable paper panel above the book, with a compact header and one entry per active artwork ID. Section (All / Paintings / Drawings), relevant Medium choices, Year (All years, confirmed numeric years, and Undated when applicable), and Order controls live only in this panel. **Featured first is the default**: the homepage’s existing featured IDs/order, followed by remaining records newest to oldest, retaining source order for matching years and putting undated works last, with no duplicates. Filters apply before this ordering, so only matching featured works are pinned. Newest first and Oldest first remain separate choices; both put undated works last and retain equal-year source order. Incompatible medium choices reset to All on a section change. Reset restores All sections/media/years and Featured first.

`normalizeMedium` in `src/lib/collection.ts` trims/collapses whitespace and lowercases comparison keys **only**. Every nonempty recorded label is offered, including Mixed Media. Display metadata is never overwritten, supports are not stripped, and no category or filename inference is applied. Thus Oil and Oil on canvas remain separate labels; casing/whitespace variants of either match together. Relevant options derive from current section records and reset correctly when switching sections.

Book artwork figures and collection entries open the same viewer. It shows a fully fitted image, its unchanged title, and only available metadata/notes/process images. A narrow information column gives images more space when only basic metadata is available; existing notes/process material get a wider scrollable information area. Mounting is restrained and metadata remains readable. Previous/next stops at the ends of the filtered/sorted gallery order when opened from All works, or the notebook’s chronological section order when opened from the book. Collection changes never rebuild/reorder the notebook or change its reading position/progress. Zoom ranges from fitted size to 3×, with native scrolling, zoom-out and Fit image controls. A new artwork starts fitted again.

The gallery uses natural-ratio images in a responsive 4/3/2/1-column grid. A local ResizeObserver measures each card into one-pixel row spans, keeping vertical and horizontal spacing consistent without blank fixed-ratio mounts. Source, keyboard, and filtered viewer ordering remain unchanged in the DOM. The observer disconnects when the panel hides/unmounts and measures again after filters or resizing.

Notebook artwork, homepage previews, gallery thumbnails, viewer images, and existing process images share prepared-source resolution and loading/error handling. Intrinsic dimensions reserve their existing geometry. Loading is distinct from the short “Image unavailable” state; failed native images are hidden while accessible artwork identity remains available. A 30-second deadline prevents stalled visible requests from loading forever; lazy offscreen thumbnails start that deadline only on entering view. Source changes reset requests, and timers/intersection observers clean up on unmount. Development diagnostics identify the original/display source without exposing those details in the public message. The viewer disables zoom/fit/panning until its image loads; failure leaves Back, Close, and previous/next navigation usable. Navigating to another artwork resets its image and zoom state.

A single native modal dialog switches between About, index, and detail views; dialogs never nest. About animates forward from its trigger for 300 ms, or opens immediately with reduced motion. Its labeled close button, Escape, and backdrop dismiss it and restore trigger focus. The phone About card has internal scrolling. **Back to All Works**, Close, and Escape from gallery details restore the exact filters, ordering, collection scroll and activating entry. Gallery Back to book returns to the notebook. Book-origin details use Back to book, Close, or Escape to return to the same confirmed spread and activating artwork. Focus stays in the active dialog; the scene is inert and book keyboard/wheel requests are paused. Opening an overlay during a turn cancels that unfinished request and retains the last confirmed reading anchor. Document scroll is locked only while the modal is open and restored afterward.

Resizing preserves the confirmed page/artwork anchor. Resizing during a turn cancels that unfinished request and restores the confirmed page. Reduced-motion navigation is immediate; enabling reduced motion during a turn completes it immediately. If Web Animations is unavailable, navigation also remains immediate and usable.

Desktop sizing uses both dimensions of the available stage after reserving header, controls, footer, frame thickness, and tab space. No document overflow is hidden. Below 700 CSS px in desktop height, the scene allows normal vertical scrolling rather than making the book text increasingly small. Resting pages and moving sheets have separate clipped viewports. The stationary ribbon is their sibling, above resting paper and below turning paper; its top anchor stays outside the turn clipping. The binding remains above these layers. No ribbon is attached to a moving face or hidden for animation.

## Page-turn engine decision

Evaluated **StPageFlip / `page-flip` 2.0.7** against its [official documentation](https://nodlik.github.io/StPageFlip/) and [source/API](https://github.com/Nodlik/StPageFlip). Its HTML loading, open-spread pairing, and imperative turns are suitable, but its unmodified cleanup fails the remount requirement: Chrome instrumentation observed rendering callbacks, one uncancelled animation frame, and a resize listener after `destroy()` with library gestures disabled. The root node is also removed by `destroy()`. See the evaluation in `docs/PROGRESS.md`.

The permitted fallback is an HTML sheet rotating around the gutter, with the outgoing right page and incoming left page paired as front/back (reversed for backward turns). The cover, binding, cord, and tabs stay fixed. Phone turns reveal the next single page; the sheet's verso is blank ivory. This is a **planar 3D hinge turn with shading, not a flexible page curl**. It uses native Web Animations and adds no runtime dependency. The adapter boundary remains replaceable if a lifecycle-safe curl engine is approved later.

A closed-cover introduction, broader phone/tablet viewer refinements, further decorative polish, image optimization, final caption/contact confirmation, and clipboard copying remain deferred. See `docs/DESIGN_BRIEF.md` and `docs/PROGRESS.md` for validation and limitations. Nothing has been deployed.
