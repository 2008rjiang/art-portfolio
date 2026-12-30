# art-portfolio

Rachel Jiang’s personal art portfolio, presented as a green cloth sketchbook on a forest-green desk. This React + TypeScript + Vite prototype has an opening spread, paintings spread, and sketches spread. Milestone 2 adds viewport-aware sizing, physical-looking HTML sheet turns, horizontal wheel navigation, and phone swipes. Phones show individual pages.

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
| `src/data/site.ts` | Name, welcome note, verified email, résumé destination, and prototype status |
| `src/styles.css` | Palette, fonts, desk, global controls, and responsive scene layout |
| `src/styles/book.css` | Book materials, page layouts, paper layers, artwork placement, and phone page styling |
| `src/components/book/BookPage.tsx` | Opening composition and reusable page content |
| `src/components/book/BookEngine.tsx` | Sheet turns, front/back pairing, animation confirmation/cancellation, and input listeners |
| `src/lib/bookGestures.ts` | Wheel-burst normalization/gating and swipe intent thresholds |

See `docs/CONTENT_TEMPLATE.md` for adding real artwork. The six local SVG illustrations are **original development placeholders, not Rachel’s art**. Their titles are sample labels; no medium, date, or dimensions are claimed as verified personal metadata. Handwritten notes are proposed interface copy, not quotations from Rachel.

`email` and `resumeUrl` are initially `null`: the pocket displays “Email to come” and “Coming soon” instead of invented destinations. Supplying an email makes it selectable text and a normal mail link; supplying a résumé path enables its ordinary link. Clipboard copying and verification with actual contact assets belong to a later milestone.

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

Home, both opening section cards, exactly two protruding section tabs, previous/next buttons, and Arrow Left/Right, Home, and End keys work. Keyboard page shortcuts ignore focused controls, contact content, modifiers, and selected text. Artwork taps/clicks do not turn pages.

Desktop horizontal wheel/trackpad bursts request one complete turn; a 260 ms quiet gap re-arms the gesture. Mostly vertical input and browser zoom remain native. Phone touch swipes have one owner in BookEngine; vertical scrolling and pinch zoom remain available. Requests received during a 720 ms turn are ignored, with no queue. Navigation counters and active sections update only when the engine confirms completion.

Resizing preserves the confirmed page/artwork anchor. Resizing during a turn cancels that unfinished request and restores the confirmed page. Reduced-motion navigation is immediate; enabling reduced motion during a turn completes it immediately. If Web Animations is unavailable, navigation also remains immediate and usable.

Desktop sizing uses both dimensions of the available stage after reserving header, controls, footer, frame thickness, and tab space. No document overflow is hidden. Below 700 CSS px in desktop height, the scene allows normal vertical scrolling rather than making the book text increasingly small. Local clipping is limited to paper faces/book bounds so 3D projections and stationery stay on their own pages.

## Page-turn engine decision

Evaluated **StPageFlip / `page-flip` 2.0.7** against its [official documentation](https://nodlik.github.io/StPageFlip/) and [source/API](https://github.com/Nodlik/StPageFlip). Its HTML loading, open-spread pairing, and imperative turns are suitable, but its unmodified cleanup fails the remount requirement: Chrome instrumentation observed rendering callbacks, one uncancelled animation frame, and a resize listener after `destroy()` with library gestures disabled. The root node is also removed by `destroy()`. See the evaluation in `docs/PROGRESS.md`.

The permitted fallback is an HTML sheet rotating around the gutter, with the outgoing right page and incoming left page paired as front/back (reversed for backward turns). The cover, binding, cord, and tabs stay fixed. Phone turns reveal the next single page; the sheet's verso is blank ivory. This is a **planar 3D hinge turn with shading, not a flexible page curl**. It uses native Web Animations and adds no runtime dependency. The adapter boundary remains replaceable if a lifecycle-safe curl engine is approved later.

A closed-cover introduction, All works with filters, artwork detail overlays, final artwork replacement, and clipboard copying remain deferred. One discreet footer label identifies the prototype; sample status remains in the artwork data and this documentation. See `docs/DESIGN_BRIEF.md` and `docs/PROGRESS.md` for validation and next steps. Nothing has been deployed.
