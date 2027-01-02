# Artwork content example

Store optimized artwork under public/art/paintings or public/art/sketches, named with lowercase hyphenated ids. Keep archival scans and source photographs outside the public assets and preferably outside the code repository.

## Implemented prototype model

`src/data/artworks.ts` is the source of truth. `artworks` contains 11 imported real works; `developmentArtworks` separately retains the six flagged SVG development samples, outside the active portfolio. The model uses nullable `medium`, `size`, and `year` so unverified information stays empty, `isSample` for provenance, and `titleIsProvisional` for display labels awaiting confirmation. See `ARTWORK_IMPORTS.md` for the exact source-file manifest and metadata still needed.

Keep imported originals intact. To add/replace an active image, place a web copy in the appropriate `public/art/paintings/` or `public/art/sketches/` directory and update its entry's URL, intrinsic pixel width/height, factual alt description, and verified metadata. Preserve stable IDs when replacing an image for the same actual artwork; do not reuse a sample ID to identify a different real work. The supplied filenames with spaces are preserved and URL-encoded by the `imported` helper. All artwork images, including navigation thumbnails, use full-image fitting rather than cropping. Book captions have a separate layout row; the viewer computes a uniform fitted scale from both available dimensions.

To add an artwork, create its entry and add an atomic page to `pages` in `src/data/bookLayout.ts`. Reference that page ID and artwork ID in exactly one desktop spread page (previews may reuse its ID). `phonePages` derives from atomic reading order; section destinations and previous/next navigation derive from the plans. There are now five spreads / thirteen atomic phone pages. No gesture or engine component needs to know the artwork's metadata. All works automatically derives from `artworks`, deduplicates IDs, and preserves source order. Its year filter appears only when at least one real numeric year exists; undated items are never assigned an invented year. Book viewer navigation follows stable section order; index viewer navigation follows its filtered results.

Confirm a title by setting `titleIsProvisional: false` and supplying the approved text. Add `medium`, `size` (with units), and `year` only from verified information. Optional `note` is exact supplied personal text, and `processImages` is an array of `{ image, alt, width, height }` for supplied process assets. Leave these absent rather than filling the viewer with fictional notes or “unknown” metadata rows. The current imported records have no confirmed year/media/physical size or process content.

Contact settings live in `src/data/site.ts`; leave `email` and `resumeUrl` as `null` until verified. Set the résumé URL to a real local file (e.g. `/resume.pdf`) or an approved destination. Check long email wrapping in the pocket after supplying the actual address. Update the proposed welcome copy in `site.ts` and optional page `note` fields in `bookLayout.ts` after Rachel confirms her wording. Desktop facing pages should have one primary heading and no automatically duplicated notes; a plan's `headingStyle: 'context'` selects the smaller contextual label. Sample metadata stays in the data and documentation, with one discreet prototype label in the footer.

## Current entry model and example

Suggested entry shape for src/data/artworks.ts:

```ts
export type Artwork = {
  id: string;
  section: "paintings" | "sketches";
  title: string;
  medium: string | null;
  size: string | null;
  year: number | null;
  alt: string;
  width: number;  // intrinsic width of the main web image
  height: number;
  image: string;
  isSample: boolean;
  titleIsProvisional?: boolean;
  sourceFile?: string;
  note?: string;
  processImages?: { image: string; alt: string; width: number; height: number }[];
};
```

Example using one current imported record (provisional title from its filename):

```ts
{
  id: "fleeting-eternity",
  section: "paintings",
  title: "Fleeting eternity",
  medium: null,
  size: null,
  year: null,
  alt: "Painting of hands surrounding smoke, a skull, a pocket watch, roses and a small bird against a deep blue background.",
  width: 3424,
  height: 4268,
  image: "/art/paintings/fleeting%20eternity.jpg",
  sourceFile: "public/art/paintings/fleeting eternity.jpg",
  isSample: false,
  titleIsProvisional: true
}
```

The example original is included unchanged. Pixel dimensions describe the image file, not the physical artwork. Do not add a duplicate entry when copying this example.

For the recommended root-hosted Vercel deployment, /art/... refers to public/art/... at runtime. If deployment is changed to a GitHub Pages repository subpath, have Codex adapt the Vite base and asset URL construction.

Use explicit layout plans that reference ids. Desktop may group multiple ids on a page. Phone should split them into large single-artwork pages. Section/year destinations and reading-position preservation should be computed from these plans, rather than using hard-coded page numbers.
