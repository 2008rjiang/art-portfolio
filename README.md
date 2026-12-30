# art-portfolio

Rachel Jiang’s personal art portfolio, presented as a green cloth sketchbook on a forest-green desk. Milestone 1 is a React + TypeScript + Vite prototype with an opening spread, paintings spread, and sketches spread. Phones show individual pages.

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
| `src/data/bookLayout.ts` | Reading order, desktop spread compositions, phone pages, and section destinations |
| `src/data/site.ts` | Name, welcome note, verified email, résumé destination, and prototype status |
| `src/styles.css` | Palette, fonts, desk, global controls, and responsive scene layout |
| `src/styles/book.css` | Book materials, page layouts, paper layers, artwork placement, and phone page styling |
| `src/components/book/BookPage.tsx` | Opening composition and reusable page content |
| `src/components/book/BookEngine.tsx` | Rendering boundary reserved for the later page-turn engine |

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

The state tests use Node’s built-in test runner. Playwright checks run headless against installed Google Chrome; install Chrome if it is absent. The configuration starts the local Vite server automatically. Browser screenshots and reports stay in ignored `test-results/`.

## Prototype scope

Home, both opening section cards, exactly two protruding section tabs, previous/next buttons, and Arrow Left/Right, Home, and End keys work. Keyboard page shortcuts ignore focused controls, contact content, modifiers, and selected text. Resizing preserves the current page/artwork anchor. Motion is limited to optional hover reactions and respects reduced motion.

Physical page turns, a closed-cover introduction, wheel/swipe gestures, All works with filters, and artwork detail overlays are deferred. See `docs/DESIGN_BRIEF.md` and `docs/PROGRESS.md` for the agreed direction, validation results, and next milestone. Nothing has been deployed.
