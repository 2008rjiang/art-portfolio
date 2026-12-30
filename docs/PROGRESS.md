# Project progress

## Current stage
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
