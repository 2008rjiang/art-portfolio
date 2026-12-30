# Artwork content example

Store optimized artwork under public/art/paintings or public/art/sketches, named with lowercase hyphenated ids. Keep archival scans and source photographs outside the public assets and preferably outside the code repository.

## Implemented prototype model

`src/data/artworks.ts` is the source of truth. The prototype uses `size: string | null` and `year: number | null` so unverified information stays empty, plus `isSample: boolean` to identify layout illustrations explicitly. The six `sample-*` SVGs are original development placeholders, not portfolio submissions. The example below is a future content template, not verified artwork.

To replace a sample, put a web image in `public/art/paintings/` or `public/art/sketches/`, then update its entry's path, intrinsic width/height, useful alt description, and verified metadata. Preserve its stable ID if the existing page compositions should keep pointing at it. Set `isSample: false` only once the entry is actual verified work. Images render fully without cropping in artwork components; the opening's small navigation thumbnails alone use a cropped preview.

To add an artwork, create its entry and add an atomic page to `pages` in `src/data/bookLayout.ts`. Reference that page ID and artwork ID in exactly one desktop spread page. `phonePages` derives from the atomic order; section destinations and previous/next navigation derive from these plans. Replace an existing composition if retaining the first milestone's three-spread scope. No gesture or engine component needs to know the artwork's metadata.

Contact settings live in `src/data/site.ts`; leave `email` and `resumeUrl` as `null` until verified. Set the résumé URL to a real local file (e.g. `/resume.pdf`) or an approved destination. Check long email wrapping in the pocket after supplying the actual address. Update the proposed welcome copy in `site.ts` and optional page `note` fields in `bookLayout.ts` after Rachel confirms her wording. Desktop facing pages should have one primary heading and no automatically duplicated notes; a plan's `headingStyle: 'context'` selects the smaller contextual label. Sample metadata stays in the data and documentation, with one discreet prototype label in the footer.

## Future expanded entry example

Suggested entry shape for src/data/artworks.ts:

```ts
export type Artwork = {
  id: string;
  section: "paintings" | "sketches";
  title: string;
  medium: string;
  size: string;
  year: number;
  alt: string;
  width: number;  // intrinsic width of the main web image
  height: number;
  image: string;
  srcSet?: string;
  note?: string;
};
```

Illustrative fields, not real portfolio content:

```ts
{
  id: "example-courtyard",
  section: "paintings",
  title: "Replace with actual title",
  medium: "Replace with actual medium",
  size: "Replace with actual dimensions",
  year: 2026, // replace with verified completion year
  alt: "Replace with a useful description of the actual artwork",
  width: 1200, // replace with exported asset dimensions
  height: 1600,
  image: "/art/paintings/example-courtyard-1200.webp",
  srcSet:
    "/art/paintings/example-courtyard-600.webp 600w, " +
    "/art/paintings/example-courtyard-1200.webp 1200w",
  note: "Optional short process note in your own words"
}
```

The example image files are not included. These are content templates only.

For the recommended root-hosted Vercel deployment, /art/... refers to public/art/... at runtime. If deployment is changed to a GitHub Pages repository subpath, have Codex adapt the Vite base and asset URL construction.

Use explicit layout plans that reference ids. Desktop may group multiple ids on a page. Phone should split them into large single-artwork pages. Section/year destinations and reading-position preservation should be computed from these plans, rather than using hard-coded page numbers.
