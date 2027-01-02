# art-portfolio

Rachel Jiang’s personal art portfolio, presented as a green cloth sketchbook on a forest-green desk. This React + TypeScript + Vite app has a layered opening spread and chronological Paintings and Sketches sections featuring a primary selection of 12 works. All 24 imported works remain in All works. The opening bio pocket, clickable notebook progress, filters, and shareable artwork viewer use the existing viewport sizing, sheet-turn engine, horizontal wheel navigation, and individual phone pages.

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

## Vercel production deployment

Import this repository into a **personal Vercel Hobby project using the Git integration**, with the repository root as Root Directory. Use a **private personal repository** if camera originals should remain private. `vercel.json` selects Vite, `npm ci`, `npm run build`, and the `dist` output directory. `package.json` pins Node **24.x**, matching the validated portable runtime's major version. No server, paid service, runtime secret or routing dependency is required. Only `dist/` is publicly served; the source repository, tests, documentation, portable tools and local environment files are not web content.

The current destination and artwork links are query parameters on `/`: `/?view=paintings`, `/?view=sketches`, `/?view=all-works`, `/?view=bio`, and `/?view=all-works&artwork=balance`. They all request the same root HTML file, so they need **no catch-all rewrite**. Existing History API behavior is unchanged. The Vercel configuration targets a root deployment; an arbitrary server path such as `/portfolio/` would need a separately configured hosting base/fallback.

Keep **all originals, `public/art/_display/`, `src/generated/art-assets.json`, and both preparation scripts in Git**. Vercel builds on Linux and reuses the checksum-validated JPEG cache; it cannot run the Windows HEIC decoder. Prepare new/changed HEICs locally before publishing a later revision. The generated outputs and repository originals remain full resolution and unchanged. The existing HEIC camera files contain GPS metadata; `postbuild` verifies their display JPEGs and excludes only the HEIC source copies from `dist`, leaving the already metadata-free display images and native JPEG intact. This protects the published website, not a separately public Git repository. All browser artwork paths still resolve through the existing manifest.

The current production output is about **168 MB**, with no single asset larger than 11 MB; source assets are about **219 MB**. Use Git import: Vercel documents a **100 MB source-upload limit for Hobby CLI deployments**. Do not remove/compress artwork to fit that CLI workflow. See [Vercel's upload limits](https://vercel.com/docs/limits#static-file-uploads) and [Git deployment documentation](https://vercel.com/docs/git). Free-plan traffic limits still apply.

The existing notebook SVG favicon is retained. The title, description, Open Graph and Twitter card tags are written into HTML at build time, so sharing crawlers do not need JavaScript. Edit the description/preview path/alt text in `site.sharing` in `src/data/site.ts`; the title uses the existing name/tagline. `public/social-preview.jpg` is a 1440×900 screenshot of the unchanged homepage. On Vercel, image/page URLs use `VERCEL_PROJECT_PRODUCTION_URL` (falling back to `VERCEL_URL`). Leave automatic system environment variables enabled, or optionally configure `SITE_URL` as the public HTTPS site URL to override it. Local builds without a domain use a relative preview URL and omit `og:url`, rather than inventing a production address. The static sharing card is shared across all tab/artwork links.

Production verification:

```sh
npm run test:production
```

This builds, excludes camera originals, audits exact-case asset paths/unchanged browser copies/metadata/output contents, then runs Chrome against **Vite's production preview on port 4173**. The exclusion/audit also runs automatically after every `npm run build`, including Vercel builds. Checks include the existing destination/history tests plus production metadata, asset-serving, complete gallery image decoding, viewer/filter return, page-turn/progress, pocket/contact and phone behavior. `npm run check:production` can rerun the file audit on an existing build. Fonts use the existing system stacks (no remote font requests). There are currently no configured process images, award photos, portrait or résumé; the audit checks those local paths when provided. `.vercelignore` excludes local development/private material from CLI source uploads; it does not remove the assets/scripts needed to build.

Readiness is verified locally, including the portable-cache path used on non-Windows hosts. No live Vercel deployment, custom domain, social-platform cache preview or physical-device test has been performed. After importing, check the five destinations and one artwork URL on the assigned domain. Deployment itself remains a separate action.

## HEIC display preparation

`npm run dev` and `npm run build` first run `npm run assets:prepare`. It scans `public/` for HEIC/HEIF sources, case-insensitively, and uses Windows WIC's installed **Microsoft HEIF Decoder** to produce full-resolution, quality-100 JPEG display copies. This decoder was exercised against all 23 current HEIC originals in this workspace. It applies EXIF orientation, converts embedded source color profiles to sRGB, and embeds the output profile. No artwork is resized, cropped, or optimized; originals stay unchanged. JPEG/PNG/WebP sources pass through unchanged.

For future additions, place the original under `public/art/paintings/` or `public/art/sketches/` and maintain its record in `src/data/artworks.ts`, retaining the original source URL and filename capitalization. Start/restart `npm run dev`, or run `npm run assets:prepare` explicitly if the preview is already running. Asset preparation does not create or rewrite artwork records. It also prepares optional process-image sources anywhere under `public/`.

Generated JPEGs live in `public/art/_display/`; `src/generated/art-assets.json` maps original URLs to those copies and their measured output dimensions. Source hashes and the conversion recipe determine collision-safe filenames. Valid outputs are reused after checksum/dimension validation; changed sources or invalid outputs regenerate. Repeated runs leave an unchanged manifest untouched. Spaces, parentheses, and Unicode filenames are supported. Generated files are excluded from source scanning and never become extra artworks.

Keep the manifest and generated JPEGs together when reviewing/committing or moving the project to another build host. A complete valid cache can be built on a non-Windows host without HEIC decoding. New or changed HEIC sources require preparation on Windows with its HEIF/HEVC decoder installed; missing/unsupported decoding fails with the affected source, rather than publishing browser-incompatible URLs. No new npm dependency is required.

## Content and appearance

| File | What to edit |
| --- | --- |
| `src/data/artworks.ts` | Stable artwork IDs, local image paths, captions, intrinsic dimensions, alt text, and sample status |
| `src/data/editorial.ts` | Shared featured IDs/order and primary-notebook date cutoff/exact exceptions |
| `src/data/bookLayout.ts` | Primary reading plan, chronological desktop compositions, year labels, individual phone pages, and section destinations |
| `src/data/sections.ts`, `src/lib/artworkOrder.ts` | Visible section labels and stable chronological ordering without changing source data |
| `src/data/site.ts` | Single profile source: name, bio, up to three facts, optional portrait/alt, email, résumé URL, opening copy, and internal prototype status |
| `src/styles.css` | Palette, fonts, desk, global controls, and responsive scene layout |
| `src/styles/book.css` | Book materials, page layouts, paper layers, artwork placement, and phone page styling |
| `src/components/book/BookPage.tsx` | Opening composition and reusable page content |
| `src/components/book/BookEngine.tsx` | Sheet turns, front/back pairing, animation confirmation/cancellation, and input listeners |
| `src/components/book/BookTabs.tsx` | Four semantic navigation controls and separate decorative divider roots/labels |
| `src/lib/bookGestures.ts` | Wheel-burst normalization/gating and swipe intent thresholds |
| `src/components/overlays/` | One modal host for About, collection/filter panel, and shared detail/zoom viewer |
| `src/lib/collection.ts`, `src/lib/overlayState.ts` | Stable filtered ordering and overlay/context transitions |
| `src/lib/artworkHistory.ts`, `src/hooks/useArtworkHistory.ts` | Destination/artwork query URLs, validated history snapshots, overlay return entries, and confirmed notebook position |
| `src/styles/overlays.css` | Cream-paper index/viewer composition based on references D and E |
| `src/components/DisplayImage.tsx`, `src/lib/displayAsset.ts`, `src/styles/images.css` | Shared prepared-source resolution, loading/failure states, and unchanged surface geometry |
| `scripts/prepare-art.mjs`, `scripts/convert-heic.ps1` | Cached full-resolution HEIC preparation with Windows decoding/color management |

See `docs/ARTWORK_IMPORTS.md` for the original import inventory and `docs/CONTENT_TEMPLATE.md` for maintenance instructions. **Current `src/data/artworks.ts` is authoritative**, including Rachel’s populated medium/year records, titles, and optional fields; import documents are historical, not a replacement data source. Supplied originals are unchanged. Unknown physical sizes and unavailable notes remain omitted. All 24 works are accessible from the index and artwork URLs; 12 are selected for the notebook. The disabled gold self-portrait remains disabled; the deleted SVG samples are not restored. Provisional/sample status stays in data and documentation rather than repeated public labels.

Edit **`src/data/site.ts`** to customize About Rachel. `bio` and `funFacts` have short editable copy using supplied facts. `portrait` accepts `{ src, alt }`, or `null`. Email, portrait and résumé elements render only when configured; null values remain hidden. Configured contact actions appear directly in About, with a selectable email/mail link and an ordinary View résumé link. No dummy destinations, pending labels, or placeholder portrait are published. This refinement preserves the homepage composition, pocket/profile content and artwork files, replacing only the featured images and fitting their local frames.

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

Four protruding notebook tabs appear in order: **Home, Paintings, Sketches, All Works**. Desktop tabs follow reference 08's divider construction: horizontal cream labels, 9 px outer corners, and short olive attachment roots tucked beneath the book. Lighter serif labels are about 18–20 px at ordinary desktop sizes; thin paper edges and a narrow attachment shadow replace raised-button bevels. A restrained 2.5 px depth step places the lowest All Works divider foremost. Hover lifts the paper slightly; quiet active paper color, visible keyboard focus and reduced motion remain. Phones retain the compact vertical controls. **Sketches** is the shared visible section name in the notebook, gallery, viewer, progress labels and announcements; the internal `sketches` key, artwork titles/descriptions and URLs remain unchanged. All Works opens the gallery and replaces the former header button; it never becomes a notebook page or changes progress counts. Bio remains on the About Rachel pocket, with no fifth tab.

The cloth cover keeps one clear edge, a softer lower contact shadow and fine stitching. Redundant inset rings and bright page-edge contrasts are reduced while the rounded corners, gutter, ribbon and physical page depth remain. These outline changes also apply on the homepage; its composition and artwork placement are preserved.

The scene reserves the complete tab footprint and uses surrounding desk space first. Book dimensions are unchanged at 1920×920, 1440×900 and 1366×768; narrower desktop windows scale the book as needed to keep all labels and focus outlines visible. The phone book position/dimensions remain unchanged. Previous/next buttons and Arrow Left/Right, Home and End keys work. The original layered name card, clip/tape, graph-paper note, handwriting, and three-artwork collage are retained. A ruled About Rachel card protrudes from a curved olive paper pocket, with the cat on its front; hover/keyboard focus lifts the button. The two large numbered section cards remain removed. Keyboard page shortcuts ignore focused controls, contact content, modifiers, and selected text. The hint reads “Scroll sideways or use the arrows.”

The book currently has **6 desktop spreads / 14 phone pages**, derived from the primary reading plan. `src/data/editorial.ts` selects all works dated **after 2022**, plus the exact IDs `balance`, `masquerade`, `abstract-acrylic-1`, `sisters`, and `sketch-study-2`. The similarly named second abstract and other sketch studies are excluded from the notebook, while remaining available in All works. See `docs/PROGRESS.md` for both complete lists.

`buildReadingPlan` sorts selected Paintings and Sketches by confirmed year, newest first, **before** pagination. Equal years retain source order; undated works follow dated works in their original relative order. No months/days, filenames, upload dates or timestamps are used. All three featured works have a substantial individual interior page at their chronological position. Consecutive Masquerade / Abstract acrylic painting landscapes stack; Bust Sketch (5) / Silver use proportion-based comparison columns. Every selected artwork appears once. Future odd plans balance consecutive pages, preferring comparisons without featured works; only an unavoidable lone work requires a quiet verso. The current plan has no empty terminal pages.

The opening collage uses **Balance → Fleeting eternity → Oil portrait study of old woman**, with Balance as the large leading image and two fitted portrait frames alongside. Its viewer follows only these three configured IDs. The name card, papers, pocket and surrounding composition remain. Phone page/control layouts retain their existing structure; the primary selection changes their count, and only the authorized homepage image frames receive local clearance adjustments. The source array in `artworks.ts` is unchanged and supplies the tie-break order. Visible Sketches labels retain the compatible internal `sketches` key. Interior headings keep compact year labels and one primary section heading per desktop spread; individual phone pages retain section context.

Desktop progress has one keyboard-accessible segment per **actual desktop spread in `bookLayout.ts`**, with “Spread X of Y” and a confirmed-position highlight. Segment activation requests a jump through the existing engine; segments lock during turns. All six current segments fit simultaneously. Widths/gaps adapt, targets stay at least 24×32 CSS px, and larger future plans wrap into additional rows without scrollbars or clipped focus. The previous/progress/next group stays compact; phone controls retain the individual-page counter.

Desktop horizontal wheel/trackpad bursts request one complete turn; a 260 ms quiet gap re-arms the gesture. Artwork buttons explicitly allow that wheel/swipe navigation; other buttons/links, contact, selection, and browser zoom retain their protections. Artwork activation opens the viewer and never requests a turn. Phone touch swipes retain their existing single owner. Adjacent turns keep their 720 ms animation. Section, progress and keyboard jumps across several spreads/pages fan multiple real HTML sheets with 120 ms staggering, correct front/back pairing and depth changes at the binding. Up to five sheets represent a long jump, keeping rendering bounded and the whole transition at most 1.1 seconds. Requests during the entire transition are ignored, with no queue. Counters and active tabs confirm only the final destination; reduced motion stays immediate. Resizing, opening an overlay or unmounting cancels every sheet together.

## All works and artwork viewer

All works opens one vertically scrollable paper panel above the book, with a compact header and one entry per active artwork ID, including all 12 secondary works. Section (All / Paintings / Sketches), relevant Medium choices, Year (All years, confirmed numeric years, and Undated when applicable), and Order controls live only in this panel. **Featured first is the default**: Balance, Fleeting eternity, Oil portrait study of old woman, followed by remaining records newest to oldest, retaining source order for matching years and putting undated works last, with no duplicates. Filters apply before this ordering, so only matching featured works are pinned. Newest first and Oldest first remain separate choices; both put undated works last and retain equal-year source order. Incompatible medium choices reset to All on a section change. Reset restores All sections/media/years and Featured first.

Desktop gallery controls share a 36 px height, thin borders, 4 px corners and clear keyboard focus. Native selects remain native; Reset filters is a quiet bordered secondary button. This treatment is scoped to the gallery at desktop widths, preserving the phone controls and viewer/Bio controls. The natural-ratio gallery grid and its card spacing are unchanged. Edit gallery control tokens in the desktop block of `src/styles/overlays.css`, tab/cover materials in `src/styles/book.css`, and shared section names in `src/data/sections.ts`.

`normalizeMedium` in `src/lib/collection.ts` trims/collapses whitespace and lowercases comparison keys **only**. Every nonempty recorded label is offered, including Mixed Media. Display metadata is never overwritten, supports are not stripped, and no category or filename inference is applied. Thus Oil and Oil on canvas remain separate labels; casing/whitespace variants of either match together. Relevant options derive from current section records and reset correctly when switching sections.

Book artwork figures and collection entries open the same viewer. It shows a fully fitted image, its unchanged title, and only available metadata/notes/process images. A narrow information column gives images more space when only basic metadata is available; existing notes/process material get a wider scrollable information area. Mounting is restrained and metadata remains readable. Previous/next stops at the ends of the filtered/sorted gallery order when opened from All works, the selected chronological section when opened from an interior page, or the three configured featured works when opened from the homepage. Collection changes never rebuild/reorder the notebook or change its reading position/progress. Zoom ranges from fitted size to 3×, with native scrolling, zoom-out and Fit image controls. A new artwork starts fitted again.

Destination links are relative to the existing deployment base:

| Destination | URL |
| --- | --- |
| Home | `/` |
| Paintings | `/?view=paintings` |
| Sketches | `/?view=sketches` |
| All Works | `/?view=all-works` |
| Bio | `/?view=bio` |

The existing History API layer handles these links without a routing dependency. Section entry points come from the current imported reading plan; direct loads/refreshes initialize at their destination without page-turn sequences. Direct gallery/Bio links use the opening spread behind the dialog. Links retain the actual current pathname (for example `/portfolio/`), other supported query parameters and hashes. No host name, base path or server rewrite was added. Unknown views normalize to Home.

Confirmed navigation across notebook sections pushes a destination entry; moves within the same section replace its current snapshot. Opening All Works/Bio pushes an overlay entry and saves the underlying notebook anchor and opener. Active-destination clicks add no duplicate entries. Back/Forward restores existing entries without pushing. Refresh preserves a matching saved section/overlay context. Close/Escape from an internally opened overlay returns to its originating notebook position/focus; closing a direct overlay link replaces its URL with a local Home destination rather than sending the visitor away. All Works stays active during gallery/details and restores the underlying notebook tab on dismissal.

Artwork links still support **`?artwork=<stable-id>`**. Legacy primary links such as `/?artwork=balance` retain primary-section navigation and return to the matching notebook spread; secondary links return to a revealed/focused All works entry. New gallery links combine parameters, for example `/?view=all-works&artwork=balance`, and navigate the saved filtered/sorted results, or all works with default filters when copied into a fresh tab. Homepage viewer links use `?view=home&artwork=balance` to preserve the configured three-work sequence; closing restores `/`. Interior links use their section view plus the artwork ID. Opening details adds one entry; previous/next replaces it. Gallery and detail entries preserve their separate return destinations, filters, order, artwork-return scroll and focus across refresh and Back/Forward. Invalid artwork IDs are removed while a valid requested destination stays usable. Direct-link dismissal stays in the app, and zoom resets when changing artwork as before.

No photographic corrections were applied: Sketch Portrait Study and Bust Sketch / Bust Sketch(2) / Bust Sketch(3) have uncertain paper boundaries, edge writing or overlapping clips. Cropping/straightening could remove intentional content. Originals, display derivatives and their color management remain unchanged; details are recorded in `docs/PROGRESS.md`.

The gallery uses natural-ratio images in a responsive 4/3/2/1-column grid. A local ResizeObserver measures each card into one-pixel row spans, keeping vertical and horizontal spacing consistent without blank fixed-ratio mounts. Source, keyboard, and filtered viewer ordering remain unchanged in the DOM. The observer disconnects when the panel hides/unmounts and measures again after filters or resizing.

Notebook artwork, homepage previews, gallery thumbnails, viewer images, and existing process images share prepared-source resolution and loading/error handling. Intrinsic dimensions reserve their existing geometry. Loading is distinct from the short “Image unavailable” state; failed native images are hidden while accessible artwork identity remains available. A 30-second deadline prevents stalled visible requests from loading forever; lazy offscreen thumbnails start that deadline only on entering view. Source changes reset requests, and timers/intersection observers clean up on unmount. Development diagnostics identify the original/display source without exposing those details in the public message. The viewer disables zoom/fit/panning until its image loads; failure leaves Back, Close, and previous/next navigation usable. Navigating to another artwork resets its image and zoom state.

A single native modal dialog switches between About, index, and detail views; dialogs never nest. About animates forward from its trigger for 300 ms, or opens immediately with reduced motion. Its labeled close button, Escape, and backdrop dismiss it and restore trigger focus. The phone About card has internal scrolling. **Back to All Works**, Close, and Escape from gallery details restore the exact filters, ordering, collection scroll and activating entry. Gallery Back to book returns to the notebook. Book-origin details use Back to book, Close, or Escape to return to the same confirmed spread and activating artwork. Focus stays in the active dialog; the scene is inert and book keyboard/wheel requests are paused. Opening an overlay during a turn cancels that unfinished request and retains the last confirmed reading anchor. Document scroll is locked only while the modal is open and restored afterward.

Resizing preserves the confirmed page/artwork anchor. Resizing during a turn cancels that unfinished request and restores the confirmed page. Reduced-motion navigation is immediate; enabling reduced motion during a turn completes it immediately. If Web Animations is unavailable, navigation also remains immediate and usable.

Desktop sizing uses both dimensions of the available stage after reserving header, controls, footer, frame thickness, and tab space. No document overflow is hidden. Below 700 CSS px in desktop height, the scene allows normal vertical scrolling rather than making the book text increasingly small. Resting pages and moving sheets have separate clipped viewports. The stationary ribbon is their sibling, above resting paper and below turning paper; its top anchor stays outside the turn clipping. The binding remains above these layers. No ribbon is attached to a moving face or hidden for animation.

## Page-turn engine decision

Evaluated **StPageFlip / `page-flip` 2.0.7** against its [official documentation](https://nodlik.github.io/StPageFlip/) and [source/API](https://github.com/Nodlik/StPageFlip). Its HTML loading, open-spread pairing, and imperative turns are suitable, but its unmodified cleanup fails the remount requirement: Chrome instrumentation observed rendering callbacks, one uncancelled animation frame, and a resize listener after `destroy()` with library gestures disabled. The root node is also removed by `destroy()`. See the evaluation in `docs/PROGRESS.md`.

The permitted fallback is an HTML sheet rotating around the gutter, with the outgoing right page and incoming left page paired as front/back (reversed for backward turns). The cover, binding, cord, and tabs stay fixed. Phone turns reveal the next single page; the sheet's verso is blank ivory. This is a **planar 3D hinge turn with shading, not a flexible page curl**. It uses native Web Animations and adds no runtime dependency. The adapter boundary remains replaceable if a lifecycle-safe curl engine is approved later.

A closed-cover introduction, broader phone/tablet viewer refinements, further decorative polish, image optimization, final caption/contact confirmation, and clipboard copying remain deferred. See `docs/DESIGN_BRIEF.md` and `docs/PROGRESS.md` for validation and limitations. Nothing has been deployed.
