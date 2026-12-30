# Project progress

## Current stage — milestone 3

Implemented the desktop All works index and shared artwork viewer, integrated all 11 imported JPEGs, and corrected image fitting. The existing visual direction, two artwork sections, confirmed reading anchor, and HTML sheet-turn engine are retained. The book now has **5 desktop spreads / 13 single pages** so every imported work is reachable. No dependency was added, the portable Node setup is unchanged, and no commit or push was made.

### Imported artwork and content integrity

- Located and visually inspected all **9 paintings and 2 sketches**, separately from the reference screenshots, textures, and SVG development art. The exact filenames, stable IDs and intrinsic pixel dimensions are recorded in `ARTWORK_IMPORTS.md`.
- All 11 source JPEGs remain unchanged. SHA-256 file-integrity comparison against a pre-integration manifest found **0 changed originals** (11,886,576 bytes total). No image crops, recoloring, replacements, or reference screenshots were used as portfolio art.
- Active `artworks` contains the real works. The six earlier SVG samples remain in a separately named, explicitly flagged `developmentArtworks` array, outside the active portfolio and collection.
- Display labels use supplied filenames only and are marked provisional. Dates, physical dimensions, media, personal notes and process images were not supplied/confirmed and are omitted. No dates were inferred from file timestamps/EXIF. Visual alt descriptions are factual drafts for Rachel to review.
- Stable active ordering is shared by the collection and section viewers. Explicit book plans include all imported works, with real-art previews on the opening spread. Section cards still navigate to Paintings/Sketches. Automatically generated margin notes from earlier sample spreads were removed rather than presented as Rachel's personal descriptions of the imported art.

### Index, viewer, and context behavior

- Top-navigation All works opens a cream-paper panel based on reference D, with a vertically scrollable thumbnail grid, unique artwork entries, All/Paintings/Sketches filters, a close/Back to book control, and a useful empty-result/reset state.
- Year options derive only from numeric metadata. All actual years currently remain null, so the year select is intentionally absent. Undated handling and a year-dependent empty state are covered with isolated test fixtures, not invented production dates.
- Real semantic artwork buttons in the book and index open the same reference-E-style viewer. It includes the complete fitted image, display label, available metadata, optional supplied notes/process fields, previous/next boundaries, zoom in/out and Fit image. New artwork starts fitted; zoom supports 1×–3× fitted size in 0.5 steps with native image scrolling.
- Book-origin viewer order follows the selected section's stable data order. Index-origin order is a snapshot of the filtered results. Details close/Escape returns to the exact collection filters, scroll position and original selected entry; Back to book exits the whole overlay. Book-origin close/Escape restores the activating artwork control and confirmed book position.
- One discriminated overlay state drives one native modal dialog. Collection DOM can remain hidden while details are active to preserve context; there are no competing or nested dialogs. Native modality, an inert background scene and explicit tab wrapping contain focus. Close restores the original control when still present, otherwise the book. Document scroll is locked only while the modal is open and released on close/unmount.
- Book keyboard handling and engine wheel/touch requests pause while any overlay is open. Opening during a pending turn cancels that unfinished request and preserves the last confirmed page. A new request after closing works normally.
- Artwork controls are explicitly exempt from the generic protected-button wheel/swipe exclusion, so horizontal scrolling over artwork still turns pages when overlays are closed. Other controls, links, contact, text selection and browser zoom keep their safeguards. Activation opens details without requesting a page turn.
- Desktop hint now reads “scroll sideways or use the arrows”.

### Image fitting and implementation locations

- Replaced fixed image heights mixed with max-width constraints with bounded image mats and `object-fit: contain`. A separate automatic caption row reserves space for long labels. Book, preview and collection images show their complete original contents without stretching or cropping.
- Viewer fitting uses both available dimensions and a uniform scale (`src/lib/imageFit.ts`), recalculated by ResizeObserver. Zoom scales both dimensions equally and reset restores fit and zero image scroll.
- Artwork content remains in `src/data/artworks.ts`; page plans remain in `src/data/bookLayout.ts`. New overlay components live in `src/components/overlays/`, state/order logic in `src/lib/overlayState.ts` / `collection.ts`, and overlay styling in `src/styles/overlays.css`. BookEngine only adds cancel/pause integration and the narrow artwork-gesture exemption; the physical turn implementation is retained.
- README, DESIGN_BRIEF, CONTENT_TEMPLATE and the import manifest describe the current workflow and missing data.

### Milestone 3 validation

- `npm run lint` — passed with no warnings.
- `npm run typecheck` — passed as a standalone command.
- `npm run build` — passed TypeScript project checks and the production Vite build.
- `npm test` — **16 tests passed**, covering existing navigation/gestures plus imported IDs/assets, unique/stable filtering, date/undated/empty-result cases, section detail order, overlay return contexts/boundaries, and fitted image geometry.
- `npm run test:browser` — **30 Chrome tests passed** in the final full run. New coverage includes collection uniqueness/filtering, book/index activation, previous/next boundaries, zoom/reset/scroll, context and focus restoration, Escape/Back to book, modal focus containment and inactive background, overlay opening during a paused turn, wheel navigation over artwork buttons, conditional year filtering and empty-result reset, real image dimensions/reachability, and modal unmount cleanup.
- Portrait, square, landscape and panoramic fitting were checked with unit geometry cases and isolated browser SVG fixtures; no test fixture replaced an original file. All 11 real images were also checked against their natural dimensions and visited through the book and viewer. The year-filter browser fixture injects a year only in that test's browser context; production dates stay null.
- Desktop panels and fitted controls were checked at **1440 × 900**, **1366 × 768**, and resizing to **1920 × 920**. Existing desktop sizing, short-window fallback, StrictMode/remount, physical-turn pairing, wheel-inertia, responsive anchor, reduced-motion and phone swipe regressions passed. No new phone/tablet overlay UX is claimed as verified.
- Visually inspected browser-generated desktop index, detail and book screenshots. This was screenshot review, distinct from automated input checks and from a physical-device session. Ignored artifacts include `test-results/m3-detail-desktop.png`, `m3-index-restored.png`, `m3-index-1366.png`, and the existing book/turn screenshots.
- An initial test used an unsuitable exact label locator for the year select; it was corrected to its accessible combobox role/name. The focused rerun and final full suite passed afterward.
- Original-image SHA-256 comparison verified **all 11 files unchanged**. `git diff --check` passed; Git only reported its configured LF/CRLF conversion notices. No commit, staging, push or deployment was performed.

### Remaining limitations and next step

This milestone prioritizes desktop functionality. Existing phone/page-turn regression checks remain, but phone/tablet overlay refinement, real-device gestures, Safari/Firefox, screen-reader sessions and further visual polish remain unverified/deferred. The physical turn is still the documented planar hinge fallback, not a flexible curl. Original JPEGs are served unchanged (about 11.3 MiB total); responsive optimization is deferred, and zoom on smaller sources is limited by their original resolution.

Rachel should confirm preferred titles, completion years, media/supports, physical dimensions with units, alt descriptions and desired ordering. Personal notes/process images should be added only when supplied. Real email/resume destinations and clipboard copying are still separate work. Review All works filtering, book/index detail activation, zoom/reset, close/Escape/Back to book, scroll/focus restoration, and horizontal wheel behavior over artwork.

Suggested commit after review: `feat: add artwork index and viewer with imported works`.

## Milestone 2 historical record

Implemented viewport sizing, physical-looking HTML sheet turns, deliberate horizontal wheel gestures, and phone swipes while preserving the opening composition, existing six artwork samples, three desktop spreads, eight phone pages, and two section tabs. Changes remain available for review without a commit or push. The portable Node runtime and dependencies remain unchanged; the evaluated `page-flip` package was removed after rejection.

### Viewport investigation and fix

Measured the original layout in Chrome before editing. The old formula treated the **outer frame** as a 1.65-ratio rectangle. In fact, only the inner paper area has that ratio: the frame is 30 px wider and 32 px taller than the paper, adding about 13.8 px to the predicted height. Header (62 px), controls (72 px), and footer (26 px) already consumed the old 160 px allowance. The outer-frame mismatch produced the desktop scrollbar; at 1920 px width the 1240 px width cap still produced a 925 px-tall document in a 920 px viewport.

| Viewport | Original document height | Corrected height |
| --- | ---: | ---: |
| 1920 × 920 | 925 px | 920 px |
| 1440 × 900 | 914 px | 900 px |
| 1366 × 768 | 782 px | 768 px |
| 390 × 844 | 844 px | 844 px |

The scene now reserves header/footer rows and a controls row. Its remaining book stage is a size container; the book takes the minimum of available width, height-derived width (including frame thickness), and the existing width cap. Tabs/shadows have explicit horizontal space. Below 700 CSS px desktop height, normal vertical scrolling retains a useful book size. No document-level overflow is hidden. The only clipping is local to paper faces/book bounds, to contain projected 3D sheets and stationery; resting artwork/captions are checked separately for clipping and overlap.

### Engine evaluation and chosen fallback

- Read the current [official StPageFlip docs](https://nodlik.github.io/StPageFlip/) and [project API/source](https://github.com/Nodlik/StPageFlip), installed npm `page-flip` **2.0.7**, and inspected its shipped implementation rather than assuming the documented API spelling. The package implements `loadFromHTML`, `flip`/`flipNext`/`flipPrev`, `turnToPage`, `flip`/`changeState` events, and `destroy`. Its open HTML spread pairing (`showCover: false`) is suitable for the layouts.
- **Specific blocker:** `Render.start()` schedules a recurring animation frame without storing a cancellation handle or exposing a stop method. `PageFlip.destroy()` removes the root/UI but does not stop that loop. With `useMouseEvents: false` (needed for exclusive custom gesture ownership), `UI.destroy()` also leaves its resize listener installed. Source inspected: shipped `src/Render/Render.ts`, `src/UI/UI.ts`, `src/PageFlip.ts`, and `dist/js/page-flip.module.js`.
- Verified cleanup in an isolated Chrome page: after calling `destroy()`, instrumentation observed **2 further rendering callbacks during a 150 ms observation**, **1 uncancelled animation frame**, and **1 retained resize listener**. The engine's root was removed as documented. This fails the requested safe resizing/remount lifecycle without a fork or private/global scheduler patches, so the unmodified engine was rejected and uninstalled. No dependency was added to the final application.
- Used the request's permitted fallback: a **planar 3D HTML sheet turn** with opaque front/back faces, a gutter hinge, perspective, backface culling, and moving shading. This is not a flexible curling paper simulation. Native Web Animations provide completion/cancellation events; no perpetual application RAF loop runs. All engine-specific code stays in `BookEngine.tsx`; content components remain independent.
- Desktop forward pairing: outgoing right page is the front, destination left page is the back; current left and destination right stay underneath. Backward pairing reverses this. Section jumps turn directly to the requested spread with the same front/back rule. The cover, gutter/binding, ribbon, and tabs never translate. Phone forward turns show the current page's front and a blank ivory verso while revealing the next single page; backward turns bring the previous front back into view. Original desktop/phone reading order is retained.

### Navigation, input, and lifecycle

- `App` keeps the sole confirmed `PageId`. All controls and gestures request a change through BookEngine. Pending animation metadata is a transaction, not a second confirmed navigation state. Only animation finish (or the engine's immediate reduced-motion path) confirms a new anchor; counter, active section, Home, and visible pages derive from it.
- Turns last 720 ms. All requests during a turn are ignored, with no queue; arrows are temporarily disabled. A direct section jump is one transition. No click-to-flip or corner-hover behavior is installed; artwork clicks/taps remain reserved for details.
- Desktop wheel deltas normalize pixel/line/page units, accumulate a 48 px intent threshold, and require horizontal dominance. One burst owns at most one turn, including inertia that outlasts the animation. A 260 ms quiet gap re-arms it. The burst gate survives navigation renders. Mostly vertical input, Ctrl/Meta zoom gestures, protected controls/contact, and selected text are not prevented or turned.
- One local touch owner handles phone swipes. It requires at least 48 px horizontal travel, horizontal dominance, a single touch, and duration no longer than 700 ms. Vertical motion, multi-touch/pinch, cancellation, selected text, and protected content are excluded. Native vertical scrolling and pinch zoom remain available.
- Resize cancels an unfinished turn and keeps the last confirmed anchor. A phone/desktop projection change preserves the exact atomic page/artwork ID. Reduced motion is immediate; changing the preference during an active turn completes it immediately. Browsers without Web Animations retain immediate navigation.
- Moving duplicate faces are inert and hidden from assistive technology; stationary controls remain outside the animated leaf. Existing keyboard safeguards and live reading announcements are preserved. Focus returns to the book when an activated in-page control leaves the DOM.
- Effect cleanup cancels owned animations, removes local wheel/touch/media listeners, and disconnects ResizeObserver. StrictMode and repeated mid-turn unmount/remount checks verify resource release, not just visual behavior.

### Targeted composition refinements

- One large section banner per desktop art spread, with a small contextual heading on the facing page. Phone pages retain their section heading.
- Smaller staggered kraft/cream/tracing backings replace the dominant flat tan rectangles; existing artwork and proportions remain unchanged.
- Optional notes now come from `bookLayout.ts`: one distinct note per art spread, without automatic duplication.
- The two right-hand sketches are larger and arranged as a balanced, gently staggered pair with readable captions and breathing room.
- A positioned rust-red marker and muted active tab color track the confirmed section via `aria-current`.
- Removed repeated sample captions/stamps and collage warning; one discreet prototype footer label remains. Sample flags, null/unverified metadata, and placeholder provenance remain in data/documentation.

### Milestone 2 validation

- `npm run lint` — passed, no warnings.
- `npm run typecheck` — passed as a standalone command.
- `npm run build` — passed TypeScript checks and the Vite production build.
- `npm test` — all **9** state/data/gesture tests passed, including unit normalization, vertical/zoom exclusions, long inertia bursts, busy suppression, swipe intent, section mapping, boundaries, and responsive anchors.
- `npm run test:browser` — all **18** Chrome tests passed in the final full run. All requested sizes (**1920 × 920, 1440 × 900, 1366 × 768, 390 × 844**) were checked across Home/Paintings/Sketches for document size, full book/tab/control bounds, and active section. A separate **1440 × 560** check verified the usable scrolling fallback.
- Browser tests cover forward/back face IDs, an actual 3D transform while paused mid-turn, fixed cover/tab/spine geometry, old counter/anchor until completion, dropped repeated requests, native wheel plus a sustained synthetic inertia tail, vertical/zoom/contact/selection exclusions, artwork clicks/taps, resize cancellation, responsive reading position, reduced motion at rest and during animation, and phone touch swipes/reversal using Chrome's touch protocol.
- The instrumented StrictMode fixture ran **three mid-turn unmount/remount cycles**. Each mounted engine had exactly 5 local wheel/touch listeners, 1 keyboard listener, and 1 ResizeObserver; unmount left **0** of each and **0 active sheet animations**. No page errors were observed by that test.
- Visually inspected browser-generated screenshots of resting layouts across the four requested sizes and paused forward/back faces. This was qualitative screenshot inspection, not a real-device gesture session. Saved artifacts (ignored) include `test-results/m2-{home,paintings,sketches}-{1920,1440,1366,390}.png`, `m2-forward-turn.png`, and `m2-back-face.png`.
- One earlier resize assertion incorrectly counted control hover CSS transitions as engine animations; it was scoped to programmatic animations, with explicit animation cancellation separately verified by the lifecycle fixture. Test-fixture type declarations were corrected before the successful final run.
- `git diff --check` — passed; Git's notices concern only configured LF/CRLF conversion. No commit or push was performed.

### Limitations and next step

The fallback is a shaded rigid-sheet hinge, not StPageFlip's flexible curl. Physical trackpad inertia and real-device touch still require hardware review; automated Chrome input is not a substitute. Safari/Firefox, screen readers, high zoom, and landscape phones remain manual checks. Actual email/resume destinations and long-address wrapping remain unverified because no real contact assets were supplied.

Review the four target viewports and forward/backward turns, including section jumps and reduced motion. The next milestone can add the deferred All works/detail overlays while preserving this reading anchor; final artwork/contact replacement remains separate. A flexible curl would require a lifecycle-safe engine or an explicitly maintained upstream fix. A closed-cover introduction and further decorative polish remain outside scope.

Suggested commit after review: `feat: fit sketchbook to viewport and add physical sheet navigation`.

## Milestone 1 historical record

The following records the earlier completed milestone and its then-current limitations; milestone 2 above supersedes its planned follow-up and deferred gesture/turn behavior.

### Stage at the end of milestone 1
Milestone 1 implemented on 2026-12-29: a runnable, styled React + TypeScript + Vite portfolio prototype. The repository initially contained the original README and an untracked instruction/reference pack, with no package.json or application. The README heading, Git history, instructions, and supplied reference images were preserved. No commit, push, deployment, or Git configuration change was made.

## Accepted direction
See DESIGN_BRIEF.md. All five supplied PNG references were opened and visually inspected. The latest request takes precedence over the older closed-cover-first plan: the prototype opens directly to an ivory-paper spread inside a green cloth book on a forest-green desk. Future desktop horizontal gestures trigger physical page turns; future phone gestures use sideways swipes.

## Completed milestone
- Three desktop spreads: opening, paintings (two studies and one featured sample), and sketches (one portrait sample and two studies).
- Eight phone pages, including separate pages for all six artwork samples. Desktop clusters do not shrink into phone thumbnails.
- Home, both opening section cards, exactly Paintings and Sketches tabs, previous/next controls, and Arrow Left/Right, Home, and End keyboard navigation. First/last controls stop at the boundaries.
- One canonical atomic page ID drives section, spread, phone page, and artwork. Responsive rendering projects that anchor into the appropriate plan without changing it. Section destinations resolve from the data rather than numeric page indexes.
- Semantic artwork figures/captions, intrinsic image dimensions, useful sample alt text, selectable HTML, live navigation announcements, skip navigation, focus indicators, and reduced-motion styles. Keyboard shortcuts ignore focused controls, contact, modifiers, and selected text.
- Layered kraft/cream paper, graph/tracing sheets, a cloth cover, page edges and gutter, tape, a clip, rust cord, contact pocket, welcome note, and pencil/cat doodles. Materials and illustrations are local SVG assets; the interface does not embed reference screenshots or load remote fonts.
- Separate artwork (`src/data/artworks.ts`), composition (`src/data/bookLayout.ts`), and identity/contact (`src/data/site.ts`) data. Replaceable engine boundary in `src/components/book/BookEngine.tsx`; content components do not import engine internals.
- Six original local SVG layout placeholders with sample labels and unverified year/size set to null. Reference-generated artwork and captions are not treated as Rachel's work. Proposed handwritten copy remains subject to Rachel's approval.
- Configurable email/resume destinations left null. The slip displays honest pending labels; no fictitious email, résumé URL, or dead contact link was added.

## Dependencies and environment
- Runtime dependencies: React and React DOM for the interface. No page-turn, animation, icon, routing, or UI-kit dependency.
- Development tools: Vite and its React plugin for serving/bundling, TypeScript and type declarations for checking, ESLint with React/TypeScript rules for linting, and Playwright for browser checks. State tests use Node's built-in runner.
- Node/npm were absent from PATH. Downloaded an ignored portable Node **24.24.0** LTS runtime under `.tools/`; npm **11.21.3** installed dependencies and generated `package-lock.json`. `.nvmrc` records the validated runtime. Normal project setup uses Node 24 and `npm ci`; README also explains this workspace's portable runtime.
- Installed React 19.3.1, Vite 8.4.6, and TypeScript 6.0.3. Resolved dependency versions are recorded in the lockfile. Installation reported zero known vulnerabilities at validation time.

## Next milestone
After reviewing this prototype, implement physical page turns inside BookEngine while keeping the existing content/layout model. Evaluate the engine's actual API and React mount/cleanup behavior. Add intentional horizontal-wheel handling on desktop and single-owner sideways-swipe handling on phones; confirm state only from engine events. Test momentum gating, section jumps, resizing, reduced motion, and contact/text-selection exclusions. A closed-cover introduction is optional and should not replace the approved opening landing without a new request.

Later milestones: replace samples with verified artwork/captions and actual contact/resume assets; add a Copy email control; add All works with section/year filters and artwork detail overlays (metadata, optional notes/process images, previous/next). Overlays must restore the same book reading position when closed. Year navigation waits for verified dates.

## Checks
- `npm run lint` — passed with no warnings.
- `npm run build` — passed TypeScript project checks and the production Vite build. `npm run typecheck` is also available; the same compiler command is included in build.
- `npm test` — all 5 state/data tests passed: stable references, section destinations, spread boundaries, sequential phone reading, and responsive anchor mapping.
- `npm run test:browser` — all 4 headless Google Chrome tests passed. Checked opening/paintings/sketches at **1440 × 900** and **390 × 844**, including tabs' pointer hit targets, section-card/tab/Home navigation, arrow boundaries, all 8 phone pages, loaded images, no horizontal overflow, artwork/heading/caption margin separation, phone-to-desktop-to-phone reading position, keyboard navigation, focus order, selected contact text, and reduced-motion mode.
- Opened and visually reviewed saved screenshots for both desktop and phone layouts. Review identified and corrected pocket text coverage and artwork crowding; automated checks now guard the interior heading/caption margins.
- `git diff --check` — passed (Git emitted only its line-ending conversion notice).
- Sandbox blocked a Node test subprocess (`spawn EPERM`); the tests were rerun successfully with approved execution outside the sandbox. Initial type-declaration and tab-stacking issues were fixed before successful checks.
- Browser screenshots are local, ignored artifacts in `test-results/`: `opening-desktop.png`, `paintings-desktop.png`, `sketches-desktop.png`, and the corresponding `*-phone.png` files. The Playwright configuration uses installed Chrome and starts its own dev server.

## Limitations and review
- Physical curl/turn animation, wheel/swipe gestures, All works, artwork details, and clipboard copying are intentionally absent from this milestone. Changes are immediate; no misleading scroll/swipe instruction is shown.
- Sample vector illustrations establish scale and composition; they do not match the reference's painted artwork or photographic material detail. Real artwork and verified personal copy are still needed.
- Email/resume interactions with actual destinations and long email wrapping still need verification when supplied. No live email, résumé PDF, or contact-copy success is claimed.
- Browser checks use desktop Chrome with phone-sized viewports, not a physical phone. Safari/Firefox, real touch hardware, screen readers, landscape phones, and high browser zoom still need manual review. Gesture behavior is deferred, not tested.
- Start locally using the README commands, then inspect all three desktop spreads and all phone pages. Source content/style locations and the safe artwork replacement process are documented in README and CONTENT_TEMPLATE.md.
- Suggested commit after review: `feat: build Rachel Jiang's sketchbook portfolio prototype`.

## Content still needed
Rachel's original paintings/sketches, accurate titles/media/sizes/years, approved alt descriptions and personal/process notes, verified email, and resume PDF. The five visual references are supplied and inspected.
