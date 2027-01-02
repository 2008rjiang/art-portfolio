# Codex prompts: use one milestone at a time

These prompts are meant for the Codex extension in VS Code, opened at the root of your existing GitHub repository. Copy the relevant prompt, let it finish, preview and review the result, then commit the milestone. They are not instructions to build everything at once.

## 1. Scaffold safely in the existing repository

Read AGENTS.md, docs/DESIGN_BRIEF.md, and docs/PROGRESS.md. Inspect the repository, current Git status, and installed Node/npm versions.

Implement only the foundation milestone:
- Scaffold a current React + TypeScript + Vite app at this repository root.
- Preserve the existing .git directory, remote, README content, and all unrelated files.
- If scaffolding cannot safely run in a non-empty directory, scaffold in a temporary directory and merge only the necessary new files.
- Add plain CSS with initial design tokens and a simple runnable placeholder screen.
- Configure useful dev, lint, build, and preview scripts, using the template's tools.
- Keep node_modules, dist, local environment files, and original large artwork scans out of Git.
- Record the Node version used and keep package-lock.json committed.
- Run lint and production build.
- Update progress and README run instructions.

Report what changed, exact preview commands, validation, and a suggested commit message. Stop after this milestone; the next task will be the book interaction prototype.

## 2. Prove the book interaction before visual polish

Read the project instructions and current source.

Build a minimal prototype with a cover and six numbered HTML pages. The aim is to validate the interaction in our design brief, not to style the final portfolio.

Start by evaluating StPageFlip, npm package page-flip, from its current official documentation. Use its HTML mode so page content remains HTML. Isolate all library interaction in src/components/book/BookEngine.tsx. Verify the installed package's actual API instead of guessing names from examples. Keep React DOM ownership and engine initialization/cleanup safe during development remounts.

Required behavior:
- Clicking or keyboard-activating the cover opens the book.
- The desktop book/spine stays anchored as pages turn.
- A deliberate horizontal gesture over the active book requests one physical-looking turn; normalize gesture units, lock during animation, and wait for momentum to settle so one swipe does not skip many spreads.
- Ignore browser zoom gestures and gestures aimed at interactive/selectable content.
- Mobile uses single pages and sideways swipes. Use one touch handler owner, not duplicate library and custom gestures.
- Previous/next buttons and arrow keys also work.
- Resize between desktop and phone layouts without losing the reading position.
- Reduced-motion users can navigate without page-turn motion.

Treat a gesture as a request to complete one turn, not continuous page-curl scrubbing. Evaluate whether the library can meet the full brief; document any mismatch and the smallest alternative without rewriting the app.

Test browser behavior if available, run lint/build, document manual checks and limitations, update progress, and suggest a commit message.

## 3. Add the content model and layout plans

Keep the proven interaction behavior.

Implement:
- src/data/artworks.ts for metadata: stable id, section, title, medium, size, year, alt text, web image variants, intrinsic dimensions, and optional process note.
- src/data/site.ts for name, contact email, and resume asset path.
- src/data/bookLayout.ts for explicit desktop and phone page plans that reference artwork ids.
- Semantic artwork figure and caption components.
- Exactly Paintings and Sketches tabs, with year groups sorted newest first.
- Section/year navigation derived from the page plans, not fragile fixed numeric indexes.
- On desktop support a large featured artwork and small curated clusters; on phone render one comfortably readable artwork at a time.
- Preserve the current artwork id when the viewport changes and translate it into the appropriate page plan.

Use labeled placeholder artwork blocks until I provide images. Keep sample content clearly separate from verified personal content. Include a short guide to adding an artwork and placing it in a spread. Add focused checks for year grouping, page mapping, and section jumps. Run lint/build and update progress.

## 4. Apply the approved visual direction

Read docs/DESIGN_BRIEF.md and inspect the selected images in docs/references. Match the materials, palette, and overall composition; implement the UI as real HTML/CSS instead of using a screenshot as a background.

Apply:
- Quiet forest-green desk and realistic green cloth cover.
- Clean cream pages, graphite type, sparse soft-lime active-tab/ribbon accent.
- Subtle paper/cloth textures with modest compressed assets.
- Realistic cover opening and the existing page-turn behavior.
- A little tape, pencil marks, and varied compositions without hiding any artwork.
- Restrained handwriting for personal notes; readable caption typography.
- Consistent light and shadow, clear focus styles, comfortable phone touch targets.
- A stable contact bookmark outside the page-turn gesture layer.

Keep the working interaction and content architecture. Test desktop/phone layouts, run lint/build, and report the concrete visual changes plus any remaining mismatch with the references.

## 5. Insert my actual artwork and contact information

Inspect the artwork files and caption information I provide. Create optimized web copies while keeping the originals outside the public production assets.

Replace labeled placeholders using only supplied artwork and verified metadata. Preserve full proportions and natural color. Generate responsive image sizes, record intrinsic width/height, reserve layout space, and choose loading behavior for current/adjacent pages. Keep larger assets for close inspection only when needed.

Insert my verified email and resume PDF. Use real selectable text, a mailto link, a Copy email button with success/error feedback, and an ordinary Resume link. A clipboard failure must leave the email available for manual copying. Contact interactions must never turn pages.

Tell me which captions or alt descriptions still need confirmation. Check every image/resume link, run lint/build, update progress.

## 6. Add the approved personality details

Add brief process notes from the text I supply, restrained hover reactions on tabs/page corners, and one optional doodle surprise.

Doodles must be keyboard/touch operable when interactive, have an accessible name, and never conceal essential artwork/contact/navigation. Scope animations to reduced-motion preference and keep pointer-driven effects optional on phones. Do not introduce sound, extra section tabs, or additional animation libraries unless necessary. Verify that clicking the doodle cannot accidentally request a page turn.

Run relevant checks, update progress, and explain how I can edit the note and surprise later.

## 7. Validate the complete experience

Review the implementation against docs/DESIGN_BRIEF.md.

Add a small meaningful browser test suite using the project's tooling, or configure Playwright if none exists:
- Cover opens with keyboard and pointer.
- A horizontal wheel gesture advances correctly and momentum cannot skip multiple spreads.
- Section tabs reach the right year/page.
- A phone swipe advances a single page.
- Contact copying, selecting text, and Resume activation do not change pages.
- Resizing preserves the current artwork.
- Reduced-motion navigation remains usable.

Check phone-sized and desktop viewports plus landscape phone height. Check captions/contact do not clip, browser zoom remains possible, and production image/resume paths work.

Run lint/build and the applicable tests. If automated touch simulation is insufficient, list the exact real-device checks still required. Fix issues within the brief and report remaining limitations honestly.

## 8. Prepare GitHub checks and deployment

Inspect the project's scripts, lockfile, and documented Node version.

Add a minimal GitHub Actions workflow that installs with npm ci and runs lint/build, plus tests only where configured and suitable for CI. Use supported official action versions after checking current docs.

Prepare this static Vite app for deployment from the repository root to Vercel. Document the build command npm run build, output directory dist, and main as the intended production branch. Confirm asset paths work at the deployment root. Add title, description, favicon, and a suitable social-preview image if I have supplied one; otherwise document what's missing.

Update README with local development, content maintenance, verification, and deployment instructions. Run final checks. Make the change reviewable and tell me the exact next GitHub/Vercel steps.

## Reusable: specific visual feedback

Keep the current behavior and component structure. On [page and viewport], change only [specific visual elements]. Target [measurable appearance]. See [reference screenshot/path]. Keep [elements that are already right]. Run lint/build and summarize the visual difference.

Example: On desktop, increase the cream margin around the painting, reduce the paper grain intensity, and make the cloth texture less contrasty. Keep the spine position and tab placement.

## Reusable: focused bug report

Reproduce this issue before changing code:
- Page/section:
- Browser/device and viewport:
- Input/action:
- Expected:
- Actual:
- Screenshot or console output:

Find the smallest cause, implement a scoped fix, test the affected interaction, and keep unrelated visual choices intact. Report what was tested.

## Reusable: resume a new Codex chat

Read AGENTS.md, docs/DESIGN_BRIEF.md, docs/PROGRESS.md, package.json if present, and the current Git diff. Summarize the implemented milestone, remaining work, and available validation commands. Then implement only this next task: [task].

## Reusable: explain the change

Explain this change as if I need to maintain it myself. Point to the relevant component/data file, describe how state and input flow through it, and show the smallest edit I would make to add another artwork or alter a page layout.

## Reusable: recover from an unwanted change

Review the current Git diff and identify only changes introduced for [specific task]. Propose and apply a focused reversal of that task while preserving unrelated existing work. Show the affected files. Do not use a broad reset or delete project files.
