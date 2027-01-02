# Project progress

## Current stage — Vercel production preparation

Prepared the existing Vite application for a root deployment through Vercel's Git integration on a personal Hobby project. No deployment, account change, dependency, commit or push was made. The notebook design, CSS, physical turns, gestures, gallery/viewer, artwork records/ordering/pagination, existing profile/contact values and all original/display image bytes are preserved.

- Added `vercel.json` with the Vite preset, `npm ci`, `npm run build` and `dist` output. All existing shareable destinations and artwork links use query parameters on `/`; they load the root HTML without a catch-all rewrite. Existing History API behavior is unchanged. The root deployment is the supported Vercel configuration; the existing prefix-preservation test exercises Vite's fallback and does not establish a deployed `/portfolio/` hosting base.
- Pinned `engines.node` to **24.x** in package/lock metadata so Vercel uses the validated runtime major rather than selecting a newer major from `>=24`. The portable Windows runtime and preparation pipeline are unchanged. All 23 prepared JPEGs and their manifest are already tracked; the unit cache test confirms the non-Windows reuse branch with no decoder/conversion. New/changed HEICs must still be prepared on Windows and included with the manifest before publishing.
- Replaced prototype page-description copy with a public portfolio description and an appropriate title derived from the existing profile name/tagline. The existing green-notebook SVG favicon is retained. Vite's HTML transform adds Open Graph/Twitter metadata before JavaScript runs, including accessible preview alt text and dimensions. `site.sharing` in `src/data/site.ts` holds editable sharing copy/path/alt text; other existing profile fields are untouched.
- Added `public/social-preview.jpg`, a **1440×900 screenshot of the existing homepage** (about 249 kB), without changing the page or artwork. Sharing URLs use Vercel's production-domain environment variable, deployment-domain fallback, or optional `SITE_URL` override. No private environment values are serialized. Builds without a configured domain omit `og:url` and use a relative preview rather than inventing a public host. Invalid/non-HTTPS/loopback/credential-bearing configured URLs fail clearly. Sharing metadata is global, with no per-artwork server rendering.
- Added `.vercelignore` for local tools, private environment/editor/agent directories, reports, tests and reference documents in CLI source uploads; added `.vercel/` to `.gitignore`. Only `dist` is served publicly. Required originals, prepared images, manifest and preparation scripts remain available to the build. Existing system font stacks are retained, so no external font download is required.
- Windows image-property inspection found GPS metadata in the camera HEIC originals. Added `scripts/prepare-production.ts` as a `postbuild` step: verify each prepared display hash, then remove only the corresponding camera HEIC copies from the resolved `dist` directory. Original repository files and full-resolution JPEGs are never modified. All existing browser paths already use those JPEGs. Unknown HEIC output files fail the subsequent audit. Keep the source repository private if its retained originals should not be publicly downloadable.
- Added `npm run check:production`, run automatically by `postbuild`: exact-case path traversal catches Linux capitalization errors even on Windows; every browser copy is checked byte-for-byte; all artwork/optional process/award/portrait/local résumé references and built HTML/CSS assets are checked; camera HEICs, unexpected output files, source maps, local machine URLs and common credential patterns fail the audit. Current output: **32 files / 167.9 MB**, 24 artworks, 0 configured process images, 0 configured award photos, no configured portrait/résumé. No existing image/path capitalization error or localhost reference was found in production output; local loopback addresses remain only in development commands/tests/docs.
- Added a separate production Playwright configuration and four deployment checks, alongside the 14 existing destination/history checks. `npm run test:production` builds, audits and serves **built `dist` on port 4173**; development HTML fixtures are not served or required. Metadata helper tests cover production/preview/custom-base URLs, domain-free local builds and invalid URL rejection. Typecheck includes the new script/config.
- README now documents actual build settings, example query links, content customization, the cached Linux build requirement, production verification and deployment limitations. Preserve full-resolution images and use **Git import**: source assets are about 219 MB and exceed Vercel's documented **100 MB Hobby CLI source-upload limit**. This is a CLI-upload constraint; the documented Git build fetches the repository instead. Free-plan traffic allowances still apply.

Validation so far: lint, standalone typecheck, `npm ci --dry-run --ignore-scripts --offline`, production build, production-file audit and all **41 unit/asset tests passed**. The build reused all 23 JPEGs with 0 conversions. Full browser regression and the final production browser rerun are in progress; final results are recorded below when completed.

No actual Linux host/Vercel build, live domain, social-platform cache inspection, physical-device session, Safari/Firefox or screen-reader session has been tested. Final publishing and assigned-domain smoke checks remain separate actions after review. Suggested commit: `chore: prepare portfolio for Vercel deployment`.

## Previous stage — visual finish and consistent Sketches naming

Polished only the tab/cover materials, shared visible section name and desktop gallery controls. Artwork records, originals/display assets, profile/contact/résumé content, homepage/interior compositions, gallery grid, routing/history and engine/progress logic are preserved. No dependency, commit, push or deployment was added.

- `styles/book.css` keeps the horizontal divider construction and hit areas while reducing desktop labels to the existing serif at a lighter 400 weight (500 current), about 18–20 px at ordinary sizes. Outer corners are 9 px. Face colors/texture now sit closer to the notebook paper; 1–2 px edges and a narrow soft shadow at the frame replace raised perimeter bevels. A 2.5 px step (7.5 px overall) makes All Works' foremost divider depth a little clearer. Roots overlap the faces and stay tucked beneath the frame, with unchanged protrusion/layout apart from the restrained depth step. Hover remains a small outward lift; focus and reduced-motion behavior remain.
- Cover styling now has one quieter edge, a soft lower contact shadow and a restrained top highlight, replacing the two bright inset rings. Stitching, cloth texture, rounded corners, gutter, bookmark and layered page depth remain. Page-edge colors are less contrasty. These authorized outline changes also appear on Home and phones without moving content.
- `data/sections.ts` now supplies **Sketches** for the existing `sketches` key. `BookTabs.tsx` consumes that same label source. Interior headings, gallery filters, viewer categories, progress descriptions and accessibility announcements therefore agree. Artwork titles, descriptions, ordinary descriptive uses of drawing, stored IDs/keys and supported URLs/route behavior were not changed.
- `styles/overlays.css` scopes a shared control system to the desktop gallery: 36 px heights, 1 px borders, 4 px corners, aligned text and consistent gaps. Native selects/keyboard behavior remain. Reset filters is a quiet bordered button, with no underline; selected section controls use readable green/cream contrast, and all controls retain a strong 3 px focus outline. Gallery markup, header structure, filtering/sorting/reset logic, image/card rules and viewer/Bio controls were not edited. Phone controls retain their original styling and placement.
- Before/after Chrome snapshots at **1440, 1024, 800, 390 and 320 px** confirm **identical homepage geometry**, including book, stationery, pocket and artwork frames. All **120 gallery card rectangles** have identical dimensions/relative grid positions, and both phone gallery control sets match exactly in bounds, font, padding, borders and shadows. The taller desktop controls use their header space; card composition and masonry spacing remain unchanged. Comparison data/captures are retained in ignored `.tools/visual-finish-before*` / `.tools/visual-finish-after*`.

Validation:

- Lint, standalone typecheck, production build and all **38 unit/asset tests passed**. Asset preparation reused all 23 display copies with 0 conversions; real decoder/orientation/cache checks remain covered.
- All **108 headless Chrome browser checks passed in the final full run**. Four new checks verify compact aligned native controls, keyboard reset/focus/filter behavior at 1440/1024/800, and consistent Sketches labels across notebook/progress/announcements/gallery/viewer. Existing divider checks now also verify the lighter label weight, 8–10 px corners and smaller typography. The full regression includes URLs/history/direct links, filtered viewer order, zoom, overlay close/focus returns, root/label stability during turns, bookmark depth, progress, resizing, phone gestures, image loading/failures and lifecycle cleanup.
- A separate before/after Chrome comparison passed exact equality for the five homepage snapshots, all 120 gallery card rectangles and both phone control snapshots. This confirms preserved composition/grid/mobile geometry independently of the new appearance checks. Gallery markup and card/grid CSS rules were not changed.
- Manually inspected the desktop Home finish, gallery controls at 1440 and 1024, the Sketches spread, and the phone gallery. These are screenshot inspections, separate from automated assertions. The desktop control rows align, paper tabs/rim are quieter, section naming agrees and phone controls retain their prior appearance. Before/after captures remain in ignored `.tools/visual-finish-before/` and `.tools/visual-finish-after/`; browser captures are in ignored `test-results/`. Physical devices, Safari/Firefox and screen-reader sessions were not tested.
- Git confirms protected artwork/profile data, homepage/interior components, gallery markup, routing/engine/progress logic, image files and conversion scripts are unchanged. `git diff --check` passed. Changes remain unstaged, uncommitted and unpushed.

Review the local preview on Home, the Sketches section and All Works at normal/narrow desktop widths. Suggested commit after review: `style: refine notebook finish and gallery controls`.

## Previous stage — reference 08 desktop divider tabs

Applied Rachel's updated preference for reference `08-tags.png`, superseding the preceding choice to retain the vertical desktop styling. The four destinations and their working URL/history behavior are preserved.

- `BookTabs.tsx` now separates decorative, aria-hidden attachment roots from readable labels inside the same native buttons. Desktop labels read horizontally on cream paper, with softly rounded exposed corners, subtle edges and shadows. Short olive roots emerge from beneath the stationary frame. The reference's purple palette, characters, typography and decorative theme were not copied.
- `styles/book.css` gives the four dividers a restrained 2 px depth step. All Works stays lowest, with the foremost stacking order, a slightly longer exposed root and one extra pixel of paper thickness. Roots remain tucked below the frame; labels are outside artwork/page masks. Hover moves the divider 4 px outward and 1 px upward, active paper/text changes stay subtle, keyboard focus remains visible, and the existing reduced-motion rule disables transitions. No orange selection line or new spread was added.
- `styles.css` reserves the entire protruding footprint and shifts the notebook/tab group together. Mid-width desk margins are reduced before scaling the book. A before/after Chrome comparison confirms identical book width/height at **1920×920, 1440×900 and 1366×768**. At narrower widths, book width changes are **−4.65% at 1280**, **−2.80% at 1024**, and **−8.07% at 800**, keeping complete labels/focus visible. The full phone book rectangle is identical at **390×844 and 320×740**. No artwork composition, metadata or original proportions changed.
- Desktop labels are approximately 130–146 px wide at the ordinary sizes and 60–82 px high, with compact labels at smaller desktop widths. Phones keep the previous vertical layout and styling; no phone redesign was introduced. Tab order remains **Home → Paintings → Sketches → All Works**. Bio stays on the pocket. All Works uses its existing gallery, restores notebook position/focus on close, and does not change the six-spread reading plan.
- Artwork/profile/contact/résumé data, originals/display assets, HEIC handling, engine/progress, URL/history implementation and overlay presentation were left alone. No dependencies, commits, pushes or deployment were added.

Validation:

- Lint, standalone typecheck, production build and all **38 unit/asset checks passed**. HEIC preparation reused all 23 display outputs, with 0 conversions.
- All **104 headless Chrome browser checks passed in the final full run**. The 8 new reference-tab checks cover exposed horizontal labels, tucked-root hit testing, All Works depth, viewport fit from 1920 down to 800 px, hover/focus/reduced motion, gallery/viewer layering, preserved gallery returns, and stationary roots/labels during forward/backward/section/progress turns. Existing coverage verifies destination/artwork URLs, direct load/refresh/Back/Forward, all progress targets and boundaries, chronological selection, all 24 images, gallery filters/zoom, About/contact, phone swipes/resizing, image failures and lifecycle cleanup. Updated general geometry checks retain vertical-phone expectations and measure actual label text separately from decorative roots.
- Manually inspected final desktop captures at 1920, 1440, 1366 and 800 px, the 320 px phone homepage, All Works, and frozen forward/section turns. Roots stay tucked, labels remain readable and exposed, and modal content covers the tabs. Screenshot inspection is separate from automated assertions. Physical devices, Safari/Firefox and screen-reader sessions were not tested.
- Before/after notebook geometry comparisons are recorded above and in ignored `.tools/reference-tabs-review/geometry.local.json`; the phone book rectangles match exactly. `git diff --check` passed. Existing uncommitted work is preserved, and nothing was staged, committed or pushed.

Review the local preview at desktop width, use each divider and progress target, and open/close All Works. Geometry comparisons and final screenshots are saved under ignored `.tools/reference-tabs-review/`. Suggested commit after review: `feat: style notebook divider tabs from reference 08`.

## Previous stage — destination URLs and the fourth notebook control

Implemented shareable Home, Paintings, Sketches, All Works and Bio destinations through the existing centralized History API implementation. After reviewing reference `08-tags.png` and the attached redesign proposal, Rachel explicitly selected **keep the current styling, add All Works as the fourth tab and implement URLs**. The horizontal tab redesign is outside this implementation.

- `src/lib/artworkHistory.ts` resolves destinations from the current imported reading plan and serializes `view` alongside artwork selection. Canonical destinations are `/`, `?view=paintings`, `?view=sketches`, `?view=all-works` and `?view=bio`. Initialization runs after synchronous artwork/layout module imports; direct section loads have no intermediate turns. New direct gallery/Bio links use the opening spread. Unknown views normalize to Home, and invalid artwork IDs leave a valid requested destination usable. URL construction preserves the actual pathname/base prefix, unrelated parameters and hashes.
- `src/hooks/useArtworkHistory.ts` pushes confirmed changes between notebook sections and overlay destinations, replaces movements within the same section and viewer steps, ignores already-active destination clicks, and restores Back/Forward without pushing. Gallery/Bio entries keep a separate notebook return key from artwork-detail return keys. Refresh retains validated matching snapshots. Explicit Close/Escape restores the promised background position and opener; direct-link dismissal replaces with a sensible local destination, with no blind Back to an external site. History events cancel any unfinished turn before restoring state.
- Existing artwork-only links retain legacy primary-section/secondary-gallery semantics. New gallery links such as `?view=all-works&artwork=balance` retain gallery navigation even for a primary work; copied links use default gallery results, while same-entry refresh retains its filtered order/context. Featured-home viewer links use `?view=home&artwork=balance`, keeping the three configured works and returning to `/`. Interior links retain section order. Gallery and detail entries independently restore filters, order, artwork-return scroll, focus and notebook anchor; stepping artwork does not grow the history stack or alter book pagination.
- `BookTabs.tsx` / `App.tsx` now expose **Home → Paintings → Sketches → All Works**. The third label maps to the existing `sketches` key; interior/gallery Drawings labels and data are preserved. All Works moved from the header, opens the existing dialog and receives focus on dismissal; no fifth Bio tab or gallery spread was added. Active paper styling follows the confirmed notebook or gallery/detail destination. CSS changes only fit the fourth existing-style control, retaining attachment/layering and notebook/artwork dimensions. Tab text uses available height and stays on one line; mobile retains its vertical layout. The About pocket remains Bio's entry point.
- No dependency, router, server rewrite, artwork/profile/contact/résumé metadata change, asset modification, HEIC change, engine/progress refactor, commit, push or deployment was added. The new reference file was left as supplied.

Validation:

- Lint, standalone typecheck, production build and all **38 unit/asset checks passed**, including new five-destination resolution, explicit/legacy artwork context, snapshot matching and pathname/parameter/hash preservation. HEIC preparation reused all 23 valid display outputs, with 0 conversions.
- All **96 distinct headless Chrome browser checks passed across the full regression run and focused rerun**. The full run had 94 passes and two obsolete expectations: one forbade the now-requested Sketches button, and another tried to reopen Bio after its URL correctly restored it on remount. Both fixtures were corrected. After the final tab text-fit adjustment, all **20 chronology/navigation/About checks passed** in the focused rerun.
- All **14 new destination checks** passed: five direct-load/refresh paths and local overlay dismissal; control activation and active-destination deduplication; browser Back/Forward without extra entries; About/All Works focus and background restoration; nested gallery filters/order/artwork-return scroll/focus and notebook anchors; copied primary/secondary gallery details; copied homepage featured and legacy links; unknown views; `/portfolio/` pathname/parameter/hash preservation; and confirm/cancel behavior during physical turns. Native Back/Forward revisits separate gallery and detail entries. The path-prefix test uses Vite's existing fallback at `/portfolio/`; no separate production host/subdirectory deployment was performed.
- Tab geometry, actual text bounds, hit testing, current state, visible keyboard focus and Home activation passed at **1440×900, 1366×768, 800×900, 390×844 and 320×740**. Existing checks cover all progress destinations/boundaries, physical paired sheet turns, stationary bookmark depth, wheel inertia, phone swipes, resizing, reduced motion, all 24 prepared gallery/viewer images, image failures/recovery, zoom, overlays/contact, remounting and cleanup.
- Manually inspected final Home/tab screenshots at 1440, 800 and 320 px, plus directly loaded All Works and Bio at 1440×900. Labels fit on one line, full artwork/notebook sizing remains, and modal papers appear above the tabs. These are screenshot inspections, separate from automated assertions; final captures are in ignored `.tools/destination-review/`. Physical devices, Safari/Firefox and screen-reader sessions were not performed.
- Git confirms artwork/profile data, originals/generated assets, HEIC scripts, engine/progress, and viewer/Bio presentation files are unchanged. `git diff --check` passed; nothing is staged, committed or pushed. The supplied reference file remains untouched.

Review with the README portable-Node setup, then try the five URLs and gallery-to-artwork Back/Forward/Close flows. Suggested commit after review: `feat: add shareable portfolio destination URLs`.

## Previous stage — Home edge tab and multiple-sheet jumps

- Moved Home from the header into `BookTabs.tsx`, above Paintings and Drawings, using the same paper shape, typography, active color, pointer interaction and keyboard focus treatment. All works remains in the header. The tab group is labeled Notebook sections, and its height/gaps fit three usable tabs at desktop and narrow phone widths. The two artwork section keys and reading plan are unchanged.
- Updated only the existing `BookEngine.tsx` animation boundary for longer jumps. Adjacent navigation retains one 720 ms sheet. A multi-spread/page jump fans real intervening HTML page faces with 620 ms sheet turns and 120 ms staggering. Depth changes while sheets are edge-on so later sheets land above earlier ones; the desk, binding, ribbon and tabs remain stationary.
- Desktop sheets retain correct outgoing/incoming front/back pairing in both directions. Phone turns retain their existing plain versos. Up to five representative sheets bound rendering for long/future plans, with the full transition taking at most 1.1 seconds. The current six-spread desktop notebook shows every crossed sheet, while long phone jumps sample intermediate pages without changing book content/order.
- Navigation remains atomic: tabs, counters, progress, URL history and canonical artwork/page anchor confirm only the final destination after the last sheet finishes. Repeated requests during the whole transition are dropped. Reduced motion remains immediate, including preference changes during a multi-sheet turn. Resizing, overlays and unmounting cancel every owned animation together and retain the last confirmed anchor; no timers or extra gesture owner were added.
- Added seven browser checks covering tab order/geometry/hit testing/focus at 1440, 1366, 390 and 320 px; real forward/back sheet pairing and staggered transforms; progress/keyboard jump distance versus adjacent turns; delayed final confirmation; busy locking; bounded phone jumps; overlay/resize cancellation and reduced motion. Existing bookmark, progress and lifecycle probes now inspect all sheets. Keyboard fixtures follow the relocated Home tab; overlay tests wait for history to restore All works before sending the next Escape.
- Artwork records, originals, HEIC preparation, editorial selection/pagination, profile/contact/résumé content, gallery filters and viewer behavior were preserved. No dependency, commit, push or deployment was added. README and design brief now describe the three notebook tabs and multi-sheet animation.

Validation: lint, standalone typecheck, production build and all **35 unit/asset tests passed**. All **81 headless Chrome browser checks passed in the final full run**, including the seven new navigation checks, existing desktop/phone gestures, all progress targets and section jumps, paired sheet faces/bookmark depth, reduced motion, resize/remount cleanup, gallery filters/zoom/return context, artwork URLs and About focus/contact behavior. HEIC preparation reused all 23 existing outputs. Manually inspected final desktop Home and forward/back staggered-sheet captures, plus the narrow 320 px homepage; three tabs fit and no binding/ribbon detachment was observed. Screenshots are retained under ignored `test-results/notebook-tabs-*.png` and `multiple-sheets-*.png`. Screenshot inspection is separate from automated checks; physical devices and Safari/Firefox were not tested.

Review using the README portable-Node setup and the local preview: select Drawings from Home, return with the Home edge tab, and jump across several progress segments. Suggested commit after review: `feat: add Home notebook tab and multiple-sheet page jumps`.

## Previous stage — shared editorial selection and shareable artwork URLs

Implemented the latest editorial request. `src/data/editorial.ts` is the single source for the featured sequence and primary-notebook date rule/exceptions. All **24 complete artwork records and original file hashes match the pre-task baseline**; no titles, dates, media, optional fields, source images, display derivatives, profile/contact/résumé content or missing information were changed. No dependencies, image compression/optimization, commit, push or deployment were added.

### Editorial selection and reading plan

Featured order is exactly **Balance → Fleeting eternity → Oil portrait study of old woman**, resolved to `balance`, `fleeting-eternity`, `oil-portrait-study`. This same configuration drives homepage previews/viewer order, gallery Featured first, and notebook presentation. Primary membership is year **> 2022**, plus `balance`, `masquerade`, `abstract-acrylic-1`, `sisters`, `sketch-study-2`. Neither the second abstract nor similarly named sketch records is accidentally selected.

The final primary selection, in notebook reading order, is:

| Section | Artwork | Year | Stable ID |
| --- | --- | --- | --- |
| Paintings | Fleeting eternity | 2024 | `fleeting-eternity` |
| Paintings | Colorful abstract | 2024 | `colorful-abstract` |
| Paintings | The color of laughter | 2024 | `the-color-of-laughter` |
| Paintings | Oil study of landscape | 2023 | `oil-landscape-study` |
| Paintings | Oil portrait study of old woman | 2023 | `oil-portrait-study` |
| Paintings | Masquerade | 2022 | `masquerade` |
| Paintings | Abstract acrylic painting | 2022 | `abstract-acrylic-1` |
| Drawings | Bust Sketch (5) | 2024 | `bust-sketch-5` |
| Drawings | Silver | 2023 | `silver` |
| Drawings | Sisters | 2022 | `sisters` |
| Drawings | Balance | 2021 | `balance` |
| Drawings | Sketch Study(2) | 2021 | `sketch-study-2` |

These 12 secondary works are now available through **All works and direct artwork links**, rather than interior notebook pages. Their records/files remain intact:

| Paintings | Stable ID | Drawings | Stable ID |
| --- | --- | --- | --- |
| Abstract acrylic painting (2) | `abstract-acrylic-2` | Bust Sketch | `bust-sketch` |
| Oil Metal Study | `oil-metal-study` | Bust Sketch(2) | `bust-sketch-2` |
| Oil Study | `oil-study` | Bust Sketch(3) | `bust-sketch-3` |
| Oil Study(2) | `oil-study-2` | Car Sketch | `car-sketch` |
| Oil Study(3) | `oil-study-3` | Sketch Portrait Study | `sketch-portrait-study` |
| Oil Study(4) | `oil-study-4` | Sketch Study | `sketch-study` |

- The reading plan has **6 desktop spreads / 14 individual phone pages**: opening, three Paintings spreads, two Drawings spreads. The unchanged stable year comparator runs on each selected section before pagination. Ties retain source order; null years remain last. No finer dates or filename inference are introduced.
- Fleeting eternity, the older-woman portrait and Balance each receive a substantial individual interior page at their chronological position. Other selected work stays complete and clear of captions/binding; Masquerade / Abstract acrylic painting stack, while Bust Sketch (5) / Silver use proportional columns. Current sections have no duplicate artwork or empty terminal pages. Future odd plans prefer nonfeatured comparisons and rebalance consecutive pages; a lone-work section can still require an unprinted verso.
- Section destinations, year headers, boundaries, notebook viewer orders and progress counts all derive from the selected plan. The engine and progress component/styles are unchanged. Secondary works are never reintroduced merely to fill a page.
- The existing opening journal composition, name card, clip/tape, papers, pocket and handwriting remain. Balance is the large leading image, with two fitted portrait frames beside it. Only local artwork-frame dimensions/positions were adapted, including clearance on the phone collage; phone page/control layouts otherwise retain their existing structure. The new primary membership changes phone page count, without squeezing desktop groups onto phones.
- All works retains all 24 unique entries. Featured first pins only matching configured featured IDs, then sorts every remaining result newest to oldest, stable for ties and null years last. Newest/Oldest, actual-label media, section/year filters, reset, empty state, filtered viewer order and gallery geometry remain intact. Filtering never changes the notebook anchor/count/order.

### Artwork URLs and context

- Added native History API handling in `src/lib/artworkHistory.ts` and `src/hooks/useArtworkHistory.ts`; no router dependency or route rewrite is required. URLs use `?artwork=<stable-id>` and preserve other query parameters and hashes.
- Opening a viewer pushes one entry after saving its originating state. Previous/next replaces that detail entry, retaining its original homepage-only, primary-section or filtered-gallery order. Refresh restores the selected artwork and serialized return context; zoom still resets to Fit on artwork changes/reload.
- History snapshots contain the confirmed notebook anchor, gallery filters/order/scroll/focus, and return origin. Browser Back/Forward restores visited state. Explicit Close/Escape/visible Back restores the promised originating context, including after revisiting a detail entry with Forward. Repeated dismissals are locked while Back is pending. Hash-only skip-link navigation preserves the current notebook anchor.
- Direct primary links close to the matching notebook spread/artwork. Direct secondary links close to All works with that entry revealed/focused. These local dismissals replace the URL without a synthetic history entry. Invalid IDs clear the invalid parameter and leave a usable opening book. Stale/malformed saved IDs or anchors are discarded safely.
- Existing dialog focus trapping/restoration, overlay background scroll/keyboard/wheel lock, turn cancellation, reduced motion, zoom, native image handling and cleanup remain. The history popstate listener cleans up during development remounting.

### Conservative photographic review

Re-reviewed the existing full-resolution display photographs/contact sheet; **no correction was safe enough to apply**. Source and prepared image bytes/dimensions are unchanged, with no derivative or duplicate record added.

- **Sketch Portrait Study:** upper-left signature and lower-left date sit at sheet edges; the lower edge slopes into a little external background and the full rectangular boundary is not visible. Rectangular cropping/rotation could remove writing or intentional margins.
- **Bust Sketch / Bust Sketch(2):** clips overlap the paper at the upper edge, with complete corners/margins unverified. Removing those surroundings would require cutting paper or retouching.
- **Bust Sketch(3):** tightly photographed with writing near the lower-right edge and incomplete boundaries; a defensible angle and safe retained rectangle cannot be established.

Drawing marks, signatures/dates, paper margins, texture and actual color are preserved. All four remain accessible in All works/direct links. The existing HEIC preparation, manifest, shared loading/error states and 23 cached full-resolution display copies were preserved.

### Validation and review

- `npm run lint`, `npm run typecheck`, `npm run build` and **all 35 unit/asset tests passed** using the documented portable Node setup. Build preparation performed **0 conversions and reused all 23** valid HEIC outputs. The existing real decoder, eight orientation fixtures, asset hashes/cache/error recovery and Unicode/path checks remain covered.
- New unit coverage verifies the exact date cutoff/exceptions, featured IDs, 12-work membership, stable primary chronology, 6/14 counts, featured interior space, odd future plans, all-24 gallery retention/order and URL/state validation. Existing gesture/overlay/image-fitting checks remain.
- **All 74 distinct Chrome browser checks passed across the regression and focused rerun.** The full run had 73 passes and one stale fixture expecting `01 / 7` instead of the existing zero-padded `01 / 07`. After correcting that expectation, all 12 overlay checks passed in the focused rerun. No implementation change was needed for that failure.
- All 12 new editorial/URL browser checks passed: complete nonoverlapping featured images at **1920×920, 1440×900, 1366×768 and 390×844**; homepage three-only viewer order; direct primary/secondary/invalid links; refresh; Back/Forward; Close/Escape/visible Back; unchanged query/hash; collection filters/order/exact scroll/focus; book anchor/progress isolation; zoom reset; native skip-link history; double dismissal; listener cleanup/remounting.
- Regression coverage includes every primary desktop page/progress target/boundary/section jump, image ratios/caption clearance, all 24 loaded gallery/viewer originals, filtered ordering/reset, physical front/back turns/bookmark depth, wheel inertia, reduced motion, responsive anchors/phone swipes, About focus/content, gallery spacing and image failure/recovery. Metadata deep equality and all **24 original SHA-256 hashes** were checked again after implementation.
- Manually inspected final Chrome captures of the 1440×900 homepage, featured portrait spread, Balance/final drawing spread, fully loaded Featured-first gallery and 390×844 homepage collage. This is screenshot inspection, separate from automated geometry/interaction assertions. Final review captures are under ignored `.tools/editorial-review/`; tests/reports remain ignored. No clipping/distortion or caption/binding collision was found in those captures.
- Git confirms no changes to `artworks.ts`, `site.ts`, original/generated art, HEIC scripts, shared image handling, engine, progress component/global styles or About/pocket components. Mobile page/control layout rules were preserved; the expressly authorized local homepage image-frame adaptation is the sole phone presentation adjustment. Physical devices, Safari/Firefox, screen readers and calibrated color review were not performed.

Review at the local preview with the README portable-Node setup: opening collage, all six progress destinations, All works filters, and primary/secondary URLs. Shared editorial choices are in `src/data/editorial.ts`; bio content remains in `src/data/site.ts`. Changes are uncommitted and unpushed. Suggested commit after review: `feat: curate notebook selections and add shareable artwork URLs`.

## Previous stage — proportion-aware interiors and chronological gallery remainder

Refined desktop interior presentation and Featured first ordering. All 24 artwork records, IDs, metadata, original files, HEIC display assets, homepage composition, profile/pocket/contact content, phone layout rules, engine, and progress-strip implementation are preserved. No dependencies, image edits/optimization, commit, push, or deployment were added.

### Desktop reading plan and compositions

- `src/data/bookLayout.ts` now produces **9 desktop spreads / 26 unchanged individual phone pages**: opening, four Paintings spreads, and four Drawings spreads. It still sorts whole sections newest to oldest before grouping, retaining equal-year source order and putting undated records last.
- Nine small explicit ID-group overrides apply only when their **complete sequence remains consecutive after sorting**. They do not change artwork metadata, rankings, descriptions, or chronology. Date changes can invalidate an override safely; the fallback retains the sorted sequence. Future odd page counts get an unprinted verso instead of splitting the final comparison pair into oversized individual features.
- The first two painting pages retain their original layout and image sizes. The color of laughter gets its own page beside the two 2023 studies. Masquerade and Abstract acrylic painting stack as landscape images. The next abstract/metal pair uses unequal columns and aligned image/caption baselines. Oil Study(4) and Oil Study form a portrait comparison; the two consecutive landscape Oil Study(2)/(3) images stack on the final painting page. Date headers, section destinations, progress targets, boundaries, and notebook detail order derive from this plan.
- Established large drawing pages remain unchanged. Six older exercises now form three two-work comparison pages; the final four share a spread, bringing the older busts together across the binding and keeping Car Sketch paired rather than promoting a leftover exercise to a final hero.
- `BookPage.tsx` passes the plan's proportion-based column weights to existing CSS; `styles/book.css` scopes comparison spacing/caption/baseline changes to desktop interiors. The prior 94% start/end staggering is removed. Images retain `contain` fitting and their complete original proportions. Homepage composition functions and all phone media-query rules are unchanged.
- At 1440×900, measured Oil Study(2)'s image area is approximately **65% larger** than the pre-change page; Masquerade is about 53% larger and the landscape abstract about 85% larger. The first two paintings and established large drawing images retain their sizes. Supporting exercises and the formerly full-page final oil study are deliberately smaller comparisons, rather than claiming every image grew.

### Gallery ordering

- `src/lib/collection.ts` preserves the existing explicit featured IDs/order at the start of matching results, then sorts the remaining works newest to oldest using the existing stable comparator. Equal-year source order, undated-last behavior, deduplication, actual-label medium filtering, section/year controls, reset, and independent Newest/Oldest options remain intact.
- Existing collection context and viewer state mechanisms are reused: filtered/sorted result IDs determine detail previous/next, Back/Escape restores the same filters/order/scroll/focus, and notebook position/progress stay independent.

### Conservative photographic review

No photographic derivatives were created. The working conversion pipeline, manifest, display dimensions, color management, and all source/display image bytes remain unchanged. Review used the existing full-resolution converted images, not filename assumptions.

- **Sketch Portrait Study:** the upper-left signature and lower-left date are at the photographed sheet edges; a little surrounding background appears below the sloping lower edge. The complete rectangular paper boundary is not visible. Cropping or rotating to fill a rectangle risks the writing or paper margin, so it remains unchanged.
- **Bust Sketch / Bust Sketch(2):** the clipboard clips overlap the paper at the upper edge, and complete upper corners/margins are not verifiable. Removing the clips would require cutting paper or retouching, so both remain unchanged.
- **Bust Sketch(3):** the sheet is already tightly photographed, with writing near the lower-right edge and incomplete paper boundaries. A reliable straightening angle and safe retained rectangle cannot be established; it remains unchanged.

This preserves complete drawing marks, writing, intentional margins, and the photographs' actual paper colors/textures. No color neutralization, reconstruction, common-aspect crop, or speculative correction was applied. Review contact sheet: ignored `.tools/interior-photo-review.png`.

### Validation and review

- `npm run lint`, `npm run typecheck`, `npm run build`, and **all 30 unit/asset tests** passed. Preparation reused all 23 existing HEIC display copies, with no conversion-system changes.
- New state/unit checks cover the curated consecutive groups, revised spread count, unchanged phone projection, safe handling of a changed year, and retaining comparison pairs in odd future sections. Gallery fixtures cover pinned featured order followed by chronological remainder, tied years, null years, duplicates, filtering, and unchanged source data.
- All **five targeted Chrome checks** passed: every desktop spread at **1920×920, 1440×900, and 1366×768**, image proportions/full visibility, caption/page/binding clearance, DOM reading order, every progress target and first/last boundaries, wider stacked oil studies, notebook detail order, gallery filtering/order/reset/zoom/detail navigation, and exact scroll/focus/book-state restoration.
- Manually inspected every revised spread at 1440×900 and the affected painting/comparison spreads at 1366×768 using saved screenshots. This visual review is distinct from automated geometry/interaction checks. Before/after screenshots and measurements are under ignored `.tools/interior-before-*`, `.tools/interior-after-*`, and `.tools/interior-baseline-geometry.local.json`; targeted review screenshots are in `test-results/interior-*-spread-*.png`.
- **All 62 headless Chrome browser checks passed** in the final full regression run. This includes all 24 loaded gallery/book/viewer images, the new composition/order checks, every progress destination, boundaries/section jumps, front/back physical turns and bookmark layering, wheel inertia, reduced motion, overlay focus/context restoration, gallery spacing/filter/reset/zoom/detail navigation, image failure/recovery, cleanup, and unchanged emulated phone pages/resizing/swipes. Manually reviewed the final desktop homepage and All works screenshots as well.
- A comparison against the pre-task data snapshot confirms **all 24 complete artwork records are identical**, including optional metadata; all 24 original file hashes are unchanged. Git confirms the HEIC scripts/manifest, shared image handling, progress component/styles, engine, profile/pocket components and data, and phone media-query rules were not modified. `git diff --check` passed. Physical devices, Safari/Firefox, and calibrated display/color review have not been performed. No mobile layout or photographic corrections are claimed. Changes remain uncommitted and unpushed.

Review using the README portable-Node setup and `npm run dev`, then visit all nine progress destinations and compare Featured first with Newest/Oldest inside All works. Suggested commit after review: `feat: refine notebook study layouts and featured gallery order`.

## Previous stage — HEIC display copies, fitted progress, and shared image states

Implemented the three requested fixes while preserving the existing homepage composition, About/profile/contact content, notebook layouts and engine, selection, and ordering implementation. Artwork records are not rewritten by this work. Rachel's concurrent medium/year edits in `src/data/artworks.ts` are retained separately from the implementation changes. All **24 original file hashes** match the baseline from before this task; no originals were resized, edited, renamed, or deleted. Changes remain uncommitted and unpushed.

### HEIC preparation and display resolution

- Added `scripts/prepare-art.mjs` and `scripts/convert-heic.ps1`. `assets:prepare` runs before development serving, production builds, and browser checks. It scans public HEIC/HEIF sources case-insensitively, excluding its generated directory; already supported images pass through. Run it explicitly, or restart the preview, after adding/replacing sources while Vite is already running.
- Verified the actual Windows **Microsoft HEIF Decoder** against all **23 current HEIC originals**. Windows WIC handles decoding and color management, applies EXIF orientation, and writes quality-100 JPEGs with embedded sRGB profiles. Output dimensions are read back from the encoded files, with a no-resizing pixel-count check. The originals' embedded profiles are respected; no automatic image enhancement is applied.
- Generated `public/art/_display/` copies and `src/generated/art-assets.json` map original URLs to output paths/dimensions. `src/lib/displayAsset.ts` resolves only at rendering time, so IDs, original source references, metadata, source order, book composition plans, and gallery ordering stay authoritative. Missing prepared HEICs produce the shared unavailable state and never become browser HEIC requests.
- Content-addressed output names handle Unicode, spaces, parentheses, and collisions; identical source bytes can share a display copy without merging artwork identities. Preparation validates source/recipe/output hashes and JPEG dimensions, reuses valid files, regenerates changed/corrupt entries, and avoids rewriting an unchanged manifest. Recipe hashes normalize Git line endings. Failures identify the affected source; temporary job files are cleaned up. Derivatives do not create artwork records.
- Complete valid generated assets can be reused by non-Windows builds. New/changed sources require Windows HEIF/HEVC decoding; the documented failure directs preparation on Windows. Keep generated JPEGs and the manifest together when moving/reviewing the project. No npm dependency was added.

### Progress and image behavior

- The ten progress segments now occupy a fitting grid with adaptive widths/gaps, **at least 24×32 CSS px** targets, full-height buttons, and padding for visible focus outlines. No overflow is concealed. Larger future reading plans wrap into more rows, and the desktop controls reserve their resulting height. Current highlighting, engine locking, boundaries, keyboard activation, and reduced-motion behavior remain unchanged. Phone controls and mobile layout rules are unchanged.
- Added `DisplayImage` and narrowly scoped `styles/images.css` across notebook artwork, homepage previews, All works, the main viewer, and existing process images. Prepared output dimensions reserve the original image geometry. Loading and “Image unavailable” are distinct; hidden failed native images cannot show a broken-image icon or long alt-text block. Titles/accessibility remain available. Source changes reset state; no unrelated fallback image or retry loop is used.
- Visible requests have a 30-second deadline; lazy offscreen thumbnails start that deadline only on entering view. Timers/intersection observers clean up on state changes and remounting. Development warnings identify original/display URLs; public error messages stay short.
- Viewer zoom/fit/panning stay disabled until an image loads, including after failure. Back, Close, and previous/next remain available. Navigating to a different artwork resets image/zoom state and recovers from a failed source. No award-image UI or new process material was added; the preparation/resolution mechanism covers such sources if used by the shared renderer.

### Validation and remaining limits

- `npm run lint`, `npm run typecheck`, `npm run build`, and **all 27 unit/asset tests** passed. The build's preparation step reused all 23 valid outputs. `git diff --check` passed.
- Asset checks cover real HEIC decoding, exact output/source hashes and dimensions, Unicode/case/path handling, identical-content reuse, source changes, corrupt output regeneration, source-specific invalid-input failures, and unchanged manifest timestamps on repeat runs. All eight EXIF orientation fixtures passed dimensions/corner-color/profile checks. An 81-point comparison of a real HEIC's color-managed decode and its JPEG stayed within mean absolute RGB error 2/255. These orientation fixtures are synthetic EXIF-tagged images; current real HEIC sources report orientation 1.
- **All 57 headless Chrome browser checks passed** in the final full run. Used an ignored isolated copy on port 5174 so ongoing artwork metadata edits could not trigger live reloads during page turns; the normal editable preview remains on port 5173. Initial live-workspace runs were interrupted by reloads. Stale fixtures referring to the removed gold portrait/11-work catalog, fixed section destinations, and old medium choices were updated to derive from the current catalog/reading plan. The touch fixture now waits for a captured compositor frame: diagnostics showed cold initial painting could turn a short CDP swipe into a >700 ms held touch. The engine's duration safeguard is unchanged; the corrected phone sequence also passed three consecutive isolated runs.
- Automated browser coverage includes all 24 images across homepage/book/gallery/viewer, prepared URLs with no direct HEIC requests, process-image resolution, supported `Balance.JPG`, loading/failure/timeout/source reset and lazy-image behavior, disabled failed-image zoom/panning and subsequent recovery, preserved overlay/book state and focus, every progress target/highlight/boundary/keyboard action at **1920×920, 1440×900, and 1366×768**, future 60-segment wrapping, physical turns/front-back pairing, bookmark depth, wheel inertia, reduced motion, repeated remount cleanup, and emulated phone resizing/swipes. Broken-image routes/fixtures are test-only; production artwork data contains no injected failure.
- Manually inspected saved desktop homepage, Paintings, All works, and failed-viewer screenshots, plus the phone homepage: artwork is upright and complete, the original layers remain in place, all ten progress marks fit, natural gallery ratios/spacing remain intact, and failure keeps a quiet aspect-preserving area with readable title/navigation. This is visual screenshot inspection, separate from automated geometry/interaction checks. Final screenshots/results are retained under ignored `test-results/asset-verification/`; the temporary project copy is removed after verification.
- Real decoder checks run on Windows; the cache-only non-Windows branch was exercised via a platform fixture, not a separate Linux host. Browser coverage uses installed headless Chrome and emulated phone widths/touch; physical phones, Safari/Firefox, screen readers, and a calibrated color-display review remain unperformed. Mobile layout changes, image optimization, new artwork content, and decorative polish remain outside this task.

Review with the normal README portable-Node setup and `npm run dev`; visit the opening spread, use all ten progress marks/tabs/arrows, and open All works/details. Future HEIC additions are prepared automatically at startup/build or explicitly with `npm run assets:prepare`. Suggested commit after review: `fix: prepare HEIC display assets and stabilize image and progress states`.

## Previous stage — artwork filename/catalog synchronization

Updated `src/data/artworks.ts` to match the user's replaced public art files: **24 active originals (13 paintings / 11 drawings)**, with exact filename/extension capitalization and spacing. No image originals, application design, dependencies, commits or pushes were changed.

- Matched **10 existing active records** by section and case-insensitive filename stem across the JPG→HEIC replacements. The shortened `Oil Portrait Study.HEIC` filename was visually checked against the existing older-woman portrait before retaining that ID/data. Existing IDs, titles, media, years, notes, size, sample/provisional status and optional fields were preserved; only image/source paths and actual pixel dimensions were updated.
- Added **14 new records** (5 paintings / 9 drawings) using exact filename-based titles and neutral alt labels. Unknown medium, physical size and year remain null; no date or medium was inferred from a filename or timestamp. New pixel dimensions came from Windows image metadata, not estimates. Artwork/ArtworkImage/AwardPhoto types remain unchanged.
- Kept the user's gold self-portrait record commented out, with its metadata intact, because that file is no longer present. Removed broken references to the deleted development SVGs while retaining the compatible empty `developmentArtworks` export.
- Source order of the existing records remains intact. The derived reading plan now contains **10 desktop spreads / 26 phone pages** automatically; no book/navigation implementation change was needed.
- Updated data/state unit assertions to use actual file inventory and generated reading-plan boundaries instead of the old 11-work catalog. Filename tests compare actual directory entries case-sensitively, since Windows `existsSync` alone would miss casing mistakes on Linux hosting.

Validation:

- A before/after comparison confirmed all descriptive metadata on the 10 matched records is unchanged, all 24 active paths match exact filenames, new pixel dimensions match file metadata, the disabled gold record remains intact, and SHA-256 hashes of all **24 current original files are unchanged**.
- `npm run lint`, standalone `npm run typecheck`, `npm run build`, and **all 23 unit tests** passed. `git diff --check` passed.
- A Chrome smoke check traversed all 10 progress destinations, found all 24 gallery entries, exercised medium filtering/reset, and opened/decoded `Balance.JPG` in the viewer at its actual **2455×3928** dimensions. No JavaScript page errors occurred.
- **Image-format limitation:** the installed Chrome decoded `Balance.JPG` but failed to decode **all 23 HEIC originals**. Their paths are valid; changing catalog references does not add HEIC decoding support. Originals were left as supplied and no public renditions/fallback placeholders were generated. Full image-layout/browser regression checks were not run: HEIC loading is blocked in this browser, and catalog-specific browser fixtures still describe the previous collection. No visual pass for the HEIC artworks is claimed.

The filename/data synchronization is complete. Browser-compatible renditions, if needed, are separate work. Review the updated records in `src/data/artworks.ts`; new descriptive metadata can remain unknown. Changes are uncommitted and unpushed.

Suggested commit after review: `chore: sync artwork catalog with updated public files`.

## Previous stage — chronological notebook, featured gallery, and focused viewer

Implemented the latest scoped refinement using current artwork records. The homepage composition, pocket/profile/contact/résumé content, artwork files and missing material were left alone. No dependencies, source-image optimization, metadata invention, commit, push or deployment was added.

### Notebook chronology and composition

- `chronologicalArtworks` in `src/lib/artworkOrder.ts` provides one stable year comparator: newest first, tied years in source order, null years last in their original order. No months/days, filenames, upload times or filesystem timestamps are used.
- `buildReadingPlan` in `src/data/bookLayout.ts` sorts each complete section **before** pagination. The same comparator drives notebook-origin viewer order. Every interior work appears once, with stable artwork IDs as anchors across desktop/phone projections. The unchanged homepage collage remains exempt.
- The result is **5 desktop spreads / 13 phone pages**: unchanged opening; three paintings spreads; Drawings. Paintings use **1 / 1 / 2 / 2 / 2 / 1** works per physical page. The newest two works get a page each; later chronological neighbors form balanced portrait pairs or stacked landscapes. The geometric studies remain in their actual 2022 positions rather than the opening painting spread.
- Actual order: gold self-portrait (2025); Fleeting eternity, Colorful abstract, The color of laughter (2024, source tie order); landscape and older-woman portrait (2023); Masquerade and both acrylic studies (2022, source tie order). Drawings remain Silver (2023), Sisters (2022). No stored titles or years were rewritten.
- Section jumps, boundaries, page turns, counters, progress segments and responsive anchors derive from this plan. Phones retain individual chronological artwork pages. A future odd section is balanced without duplication; a single-work section can have a blank, inaccessible paper verso rather than a public placeholder.
- Interior headings use one consistent compact treatment, one visible section heading per desktop spread and useful year labels. Phone pages keep section context. Generic “Colour & light” / “Studies & observations” subtitles were removed. Desktop metadata is 14 px and titles at least 16 px; captions and image-fitting remain tightly paired and clear of the binding/page edges.
- `src/data/sections.ts` maps the existing `sketches` key to visible **Drawings** consistently across tabs, filters, page labels, announcements and viewer. The homepage’s existing personal copy is untouched. The browsing hint is “Scroll sideways or use the arrows.” and the internal All works button has no external-link arrow.

### Independent gallery ordering and media

- **Featured first** is the gallery/reset default. It reuses `featuredArtworkIds` from the unchanged homepage plan (Fleeting eternity, Silver, Masquerade), then appends all remaining artworks in their original stable source order. Every ID appears exactly once, including after filtering. Newest first and Oldest first remain available and preserve tied/null-year rules.
- Medium choices now derive from every actual nonempty label, including **Mixed Media**. `normalizeMedium` only trims/collapses whitespace and normalizes casing for matching; display metadata stays unchanged. No whitelist, support stripping, filename inference or category guessing is applied. Relevant choices reset incompatible selections when sections change.
- Gallery filtering/sorting affects only results and gallery-origin detail navigation, never the notebook plan, position or progress. Reset consistently restores All sections/media/years and Featured first. Existing empty-state, result-count and scroll/focus restoration behavior remains.
- The header/title is substantially smaller, filter controls are compact and readable, outer padding is reduced, captions use consistent serif titles plus readable year text, and natural-ratio images retain orderly responsive gutters/incomplete rows. The existing measured grid and cleanup behavior are retained.

### Viewer and returns

- Basic title/medium/year information uses a narrow 230–260 px desktop column, leaving more room for the image. Existing notes/process material use a wider internally scrolling information column. No missing description, attribution, dimensions or process material was filled in.
- The narrow paper border follows the image itself; the larger scrollable inspection area has no oversized blank paper frame. Fit, zoom, native panning/scrolling, reset-on-next and complete aspect-ratio-preserving images remain intact.
- Gallery-origin details provide explicit **Back to All Works**. That action, Close and Escape restore the original filters, ordering, exact scroll and originating artwork focus. Gallery Back to book then returns to the notebook. Book-origin details provide Back to book and retain the same spread/opener while previous/next follows the chronological section order.

### Preservation and validation

- SHA-256 comparison found **0 changed files across 22 protected paths**: `artworks.ts`, `site.ts`, About/pocket/dialog components, `BookEngine.tsx`, the shared Artwork component, and all 11 JPEG originals / 3 retained development SVGs. Resolutions, compression/file sizes and optional metadata fields are preserved.
- Source comparisons confirm identical Welcome/Collected component bodies and identical desktop, phone and narrow-phone homepage decorative CSS. Desktop/phone welcome-page crops also matched the pre-edit captures exactly. The unchanged collage IDs, markup, styles and assets were reviewed in before/after screenshots; this is a composition check, not a claim of identical JPEG rasterization in every browser capture.
- `npm run lint` — passed with no warnings.
- `npm run typecheck` — passed independently.
- `npm run build` — passed TypeScript and the Vite production build, using the documented portable Node runtime.
- `npm test` — **23 passed**, covering complete chronological sections before/across pagination, stable tied/undated fixtures, exact interior coverage, section/spread/phone anchors, featured/default ordering, Mixed Media and whitespace/case normalization, reset behavior, overlay context, gestures and image fitting.
- `npm run test:browser` — **50 passed in the full Chrome run**, including new chronology/visual sequence/font-size checks, all-artwork notebook viewer navigation, Featured first and Mixed Media, explicit return destinations and exact gallery context, compact/extended viewer fitting, plus existing page turns, bookmark depth, progress, phone swipes, resizing, reduced motion, About, focus, empty/incomplete galleries and lifecycle cleanup. Tests that assumed unconfigured contact data now derive their expectations from the existing profile without changing it.
- After the final viewer-only image-border adjustment, the production build passed again and **all 15 chronology/gallery/viewer checks passed in a targeted rerun**. Zoom assertions use unrounded DOM bounds so exact 2× scaling is checked without integer `clientWidth` rounding errors.
- Desktop visual review: first/newest painting spread, paired 2024/2023 spread, older 2022 spread, compact Featured-first gallery and image-focused viewer. Responsive bounds remain covered at **1920×920, 1440×900, 1366×768, 390×844**, gallery widths 1440/1024/390/320, and the 1440×560 short-window fallback. Screenshots are automated Chrome captures inspected separately from assertions; no physical-device session is claimed.
- `git diff --check` passed. Review artifacts are ignored under `.tools/chronology-*.png`, `.tools/home-*-before/after-*.png` and `test-results/`; source files remain uncommitted and unpushed.

All requested functional work is implemented. Actual hardware touch/trackpad testing, Safari/Firefox, screen readers and high zoom remain manual review. Image optimization and supplying missing artwork/profile material remain outside this scope. Next: review the chronological compositions and return flow in the local preview; deployment is a separate action.

Suggested commit after review: `feat: order notebook chronologically and refine collection browsing`.

## Previous stage — layered homepage pocket, bookmark depth, and denser artwork layouts

Implemented the latest refinement request using the existing React components, HTML sheet-turn engine, shared profile dialog, and original artwork records. This supersedes the cleaner opening presentation and the earlier fixed 5-spread reading plan. No dependencies, commits, pushes, or deployments were added.

### Homepage and bio pocket

- Inspected `01-opening.png` and `07-home-pocket-bio.png`. Restored the layered name card, kraft/tracing papers, clip, restrained tape, graph-paper note and handwriting. Kept the original three-artwork collage, with its existing artwork IDs/order and layered papers. The large numbered Paintings/Sketches cards stay removed.
- A proportionate muted olive pocket now holds a ruled cream index card with “About Rachel ↗”, “Bio, fun facts & contact”, and a small ABOUT tab. The curved SVG front covers only the blank lower card; the sleeping cat sits on the pocket, clear of both labels. Mouse hover and keyboard focus lift the semantic button 9 px.
- Reused the existing 300 ms profile overlay and all its dismissal, focus, paused-background, scroll-lock, mobile and reduced-motion behavior. **Customize the bio, facts, optional portrait/alt, email and résumé in `src/data/site.ts`**; that file was unchanged by this refinement. Missing contact values stay hidden. No prototype or pending-contact labels returned.

### Stationary bookmark and physical turns

- Cause: the old isolated/clipped `.book-pages` made its entire turning-sheet subtree one stacking context, while the ribbon was a higher sibling of that context. Its rightward offset and rotation then painted the cord over moving artwork. Raising/lowering a face inside that isolated subtree could not establish the intended depth.
- Resting pages and moving sheets now have separate clipped sibling viewports under `.book-pages`. The stationary ribbon is another sibling: resting paper at depth 0, ribbon at 10, clipped turning paper at 20, fixed binding at 30. The ribbon runs beside the gutter, with its top anchor outside the turn viewport and within the cloth frame. Its tassel is outside the moving-page clipping too.
- Opaque front/back paper naturally occludes the cord when passing over it; no visibility toggle, animation-time hiding, reparenting into a leaf, or disabled turn is used. The rust bookmark and other intentional rust accents remain. Edge-tab selection now uses the existing subtle paper-color change; the rust stroke was removed and visible keyboard focus retained.

### Artwork pagination and fitting

- **4 desktop spreads / 13 phone pages**: opening; two paintings spreads; sketches. The nine paintings occupy four physical pages in **2 / 3 / 2 / 2** groups: stacked portrait/landscape, asymmetric trio, staggered portraits, and a tall portrait pair. Each of the two detailed sketches retains a full physical page. Phones keep one artwork per page.
- Revised `bookLayout.ts` only for composition/pagination, preserving atomic artwork anchors and source reading order. Section destinations remain landscape/Silver, and progress counts/jumps derive from the actual new plan. Every interior artwork appears exactly once; opening previews are retained rather than adding filler duplicates.
- Compact section headings, tighter outer margins, 3 px mounts, reduced caption gaps and no individual backing-paper stacks give the images more space. Fitting measures the allocated figure and real caption height, then centers a tight image/caption group; borders follow image proportions without cropping or distortion.
- Chrome geometry comparison at **1440×900** found **8 of 11 interior images larger** than before: landscape **144×192 → 183×244**, Masquerade **233×192 → 269×222**, gold self-portrait **210×419 → 226×451**, and both sketches increased from 419 to 525 px in height. Fleeting eternity, the first acrylic abstract, and Colorful abstract are smaller within their new groups (249×310, 210×155 and 231×296 respectively); this is the explicit density/readability tradeoff. All remain fully visible and open in the unchanged zoom viewer.

### All works spacing

- Natural-ratio images now fill their card width with narrow borders, consistent 8 px image/caption spacing, equal column widths and stable outer insets. A local ResizeObserver assigns one-pixel grid row spans to avoid large row gaps beneath shorter works. It disconnects while hidden/on unmount and remeasures after filters and resizing.
- Responsive 4 / 3 / 2 / 1-column layouts use a uniform 24 px desktop or 16 px phone gap. Partial results retain column width rather than stretching into large frames. DOM/filter/viewer order, all sorting controls, exact collection scroll restoration and notebook independence remain intact.

### Verification

- `npm run lint` — passed, no warnings.
- `npm run typecheck` — passed independently.
- `npm run build` — passed TypeScript and the Vite production build with the documented portable Node runtime.
- `npm test` — **21 passed**, including new exact interior coverage/order, composition counts, phone page independence, spread boundaries and responsive anchors.
- `npm run test:browser` — **47 passed in the final full Chrome run**. New tests verify pocket label/cat/front clearance, hover/focus lift and focus restoration at 1440/390/320 px; stationary ribbon geometry/depth and actual painted occlusion during forward/backward, section and progress turns; tab stroke removal with keyboard focus; and gallery gap/ratio/caption/incomplete-row behavior for All/Paintings/Sketches/year-filtered results at 1440/1024/390/320 px. Existing keyboard, wheel inertia, phone swipes, overlays, reduced motion, viewer zoom, scroll restoration, StrictMode cleanup and all artwork access checks pass.
- Existing full-book bounds pass **1920×920, 1440×900, 1366×768, 390×844**, plus the **1440×560** scrolling fallback. All thirteen phone pages retain clear artwork/caption bounds.
- Qualitative screenshot inspection: revised desktop opening and both painting spreads; 320 px pocket; desktop All and partial year-filtered gallery; 390 px gallery; paused forward/back/progress and mid-turn faces. This is separate from automated assertions and is not a physical-device session. Ignored artifacts include `test-results/pocket-*.png`, `bookmark-*.png`, `gallery-spacing-*.png`, and `.tools/refine-*.png` / before/after image geometry.
- SHA-256 comparison: **0 changes across 16 protected files** (artwork records, profile data, all 11 JPEG originals, 3 retained development SVGs). Existing unrelated worktree edits and the new reference image remain preserved. `git diff --check` passed; no commit or push was performed.

Review at `http://127.0.0.1:5173`: open the pocket, turn in both directions, jump via tabs/progress, then compare All works filters. Actual touch/trackpad hardware, Safari/Firefox, screen readers and high zoom remain manual checks. The engine remains the existing planar HTML sheet hinge rather than a flexible curl. Real profile contact destinations/portrait remain unverified until supplied. Next: review the density tradeoff and confirm final profile/artwork content before publication.

Suggested commit after review: `feat: restore journal pocket and refine artwork pagination`.

## Previous stage — notebook progress, collection filters, and About Rachel

Implemented the requested notebook progress strip and All works filtering/ordering, followed by the opening-page/About and artwork-hierarchy update. The latest request supersedes the earlier visible prototype label and contact-pocket presentation. No dependency, artwork-data replacement, reading-plan rebuild, engine replacement, commit, or push was performed.

### Notebook progress and collection state

- Desktop previous/progress/next controls form one compact group beneath the book. The hint reads “Scroll to turn pages”. Phone navigation retains its single-page counter and usable arrow targets.
- One accessible button represents each desktop spread in the actual reading plan: currently **5 spreads**, independent of **11 artworks / 13 single pages**. “Spread X of Y” and `aria-current="step"` follow the confirmed engine position. Click, Enter, and Space request real engine jumps. Segments lock during animation; reduced motion confirms immediately. A bounded scrollable strip accommodates future spread growth without overflowing the controls.
- Global navigation remains Home and All works; the two side tabs remain Paintings and Sketches. No Browse panel or notebook-adjacent filter controls were added.
- All works owns section, relevant medium, confirmed year/Undated, and Newest first/Oldest first controls. Newest first is the default. Incompatible medium selections reset on section changes; a clear reset, result count, and empty state are provided.
- `normalizeMedium` in `src/lib/collection.ts` is the documented, conservative label helper (see README). It recognizes confirmed Oil/Acrylic/Charcoal/Pencil variants without filename inference. Mixed/unknown/ambiguous media remain accessible under All. Known years sort in the selected direction; undated works remain last, and equal-year groups retain source ordering.
- Filtered collection IDs alone determine detail previous/next order when opened there. Closing details restores filters, sorting, exact scroll, and activating entry. Direct book details retain the original section order. Collection operations never reorder the notebook, rebuild its reading plan, or move its confirmed anchor/progress.

### About and visual hierarchy

- The opening left page now has a slightly smaller name card, “Paintings & sketches”, one short introduction, and a lower-left About Rachel button. Large duplicate section-navigation cards and excess opening backing layers were removed. The greeting, sleeping cat, cloth, cream paper, binding, tape, and right-hand artwork arrangement remain; the optional greeting hides below 361 px to preserve breathing room.
- **`src/data/site.ts` is the single editable profile source** for name, bio, up to three facts, optional portrait with alt text, email, and résumé URL. Starter copy uses only Rachel’s supplied facts. Portrait, email, and résumé remain null and hidden until configured; no dummy links, unavailable labels, or placeholder portrait are published. The existing `welcome: 'hello!'` edit is preserved.
- About reuses the existing single native dialog, animating from its card for 300 ms. It has a labeled close button, Escape/backdrop dismissal, focus trapping/restoration, scroll locking, paused background navigation, and near-fullscreen internally scrolling phone paper. Reduced motion skips/finishes its animation. Cleanup cancels owned animation/media listeners and releases the modal/scroll lock during remounts. Long scrollable content explicitly starts focus on the intended close control.
- Artwork mounts now follow the fitted image proportions with a modest border and separate compact captions, rather than leaving the image inside a wide fixed paper rectangle. Studies have more image space, featured works retain substantial height, and complete originals remain visible. All works thumbnails use their natural aspect ratios in the existing gallery grid.
- Header copy is “RJ / SELECTED ARTWORK”. Repeated public prototype/provisional-title warnings were removed from the footer, index, and viewer; their data fields remain intact. The two brief observation phrases remain.
- `src/data/artworks.ts`, its existing Artwork/ArtworkImage/AwardPhoto types and optional fields, `src/data/bookLayout.ts`, and the imported originals are preserved. Current populated artwork records take precedence over historical import documents. The physical sheet-turn boundary and existing viewer/zoom remain in place.

### Verification and remaining review

- `npm run lint` — passed, no warnings.
- `npm run typecheck` — passed as a standalone command.
- `npm run build` — passed TypeScript and the production Vite build, using the documented portable Node runtime.
- `npm test` — **20 passed**, covering reading-plan jumps/anchors/boundaries, wheel/swipe intent, conservative medium normalization, combined filters/reset, stable newest/oldest/null-year ordering, original section order, collection context, and image fitting.
- `npm run test:browser` — **39 passed in the final full Chrome run**. Coverage includes engine-confirmed progress jumps/highlights/locking/boundaries; a 60-spread local-overflow fixture with visible keyboard focus; relevant medium/year/order/reset/empty results; filtered detail order and unchanged notebook progress; collection scroll/focus restoration; existing zoom and dismissal; About at 1440/390/320 px with centered bounds, focus trapping/restoration, Escape/backdrop/close, paused background input, reduced motion, 300 ms animation and remount cleanup; and browser-only long profile/portrait/contact fixtures. Existing physical turns, repeated gestures, phone swipes, section jumps, responsive anchors, and lifecycle checks also pass. Layout bounds cover **1920×920, 1440×900, 1366×768, 390×844**, plus the **1440×560** scrolling fallback. The 320 px opening explicitly checks that the name, introduction, and About card do not overlap.
- Qualitative inspection: opened browser-generated screenshots of the revised 1440 px opening/artwork/index views, centered desktop About card, 390 px opening/About, and 320 px opening/About. Corrected opening copy overlap, narrow-phone spacing, proportionate thumbnail mounts, and desktop About sizing during this review. This was screenshot inspection, not a physical-device session.
- Integrity comparison — **0 changes across 16 protected files**: artwork records, reading plan, all 11 JPEG originals, and 3 retained SVG development assets. Existing unrelated edits, including the deleted `READ_FIRST.md` and the `hello!` welcome text, were preserved.
- `git diff --check` — passed. No dependencies were added; no commit or push was performed.

Browser checks use installed desktop Chrome with emulated viewport/touch input. Physical trackpad/touch hardware, Safari/Firefox, screen readers, and high zoom remain manual review. Optional contact/portrait/résumé rendering was exercised with browser-only fixture values; actual destinations cannot be verified until supplied. Varying notebook page compositions, image optimization, further decorative polish, and broader phone/tablet gallery/viewer redesign remain deferred.

Review the running local preview at `http://127.0.0.1:5173`, open About Rachel, and customize `src/data/site.ts`. Next: confirm profile destinations/assets and final artwork metadata before publication.

Suggested commit after review: `feat: refine portfolio navigation and add About Rachel`.

## Milestone 3 historical record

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
