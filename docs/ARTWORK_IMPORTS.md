# Imported artwork — milestone 3

All 11 supplied JPEGs were visually inspected and integrated. The originals remain at their original paths, names, dimensions, and colors; no crops, rewrites, or replacement images were generated. Reference PNGs, texture SVGs, and the six development illustrations are excluded from the active portfolio.

The display labels below are taken from filenames, with initial capitalization only. They are **provisional**, not newly invented artistic titles. All records have `titleIsProvisional: true`. No separate caption sheet, dates, physical sizes, media confirmations, or personal/process notes were supplied. Those fields remain null/absent and are omitted from the interface. Even filenames that mention oil/acrylic are not treated as independently verified media metadata.

## Paintings (`public/art/paintings/`)

| Original filename | Stable artwork ID | Image dimensions (pixels) |
| --- | --- | --- |
| `oil study of landscape.jpg` | `oil-landscape-study` | 393 × 525 |
| `masquerade.jpg` | `masquerade` | 637 × 525 |
| `fleeting eternity.jpg` | `fleeting-eternity` | 3424 × 4268 |
| `abstract acrylic painting.jpg` | `abstract-acrylic-1` | 711 × 525 |
| `abstract acrylic painting (2).jpg` | `abstract-acrylic-2` | 979 × 1239 |
| `colorful abstract.jpg` | `colorful-abstract` | 2614 × 3346 |
| `oil portrait study of old woman.jpg` | `oil-portrait-study` | 387 × 525 |
| `the color of laughter.jpg` | `the-color-of-laughter` | 2444 × 3304 |
| `self portrait in gold.jpg` | `self-portrait-in-gold` | 1867 × 3727 |

## Sketches (`public/art/sketches/`)

| Original filename | Stable artwork ID | Image dimensions (pixels) |
| --- | --- | --- |
| `silver.jpg` | `silver` | 325 × 525 |
| `sisters.jpg` | `sisters` | 856 × 1239 |

## What Rachel should supply next

- Confirm preferred titles, including whether the descriptive filenames should remain the final display labels.
- Supply completion years, media/supports, and physical dimensions with units. Image pixel dimensions above are not the physical artwork sizes.
- Review the factual visual alt descriptions in `src/data/artworks.ts`; they are observations of the supplied images, not personal interpretations or verified identities.
- Optionally supply exact personal notes, process photographs, and their descriptions. The viewer supports these fields but displays no invented process content.
- Confirm the desired artwork ordering/selection. The current stable order is defined in `artworks.ts` and reflected by the explicit book plans.

All works contains one entry per active artwork ID. Every imported work has a dedicated reading anchor in the book; desktop uses three paintings spreads and one sketches spread after the opening spread. The opening collage reuses three real artworks as previews. Existing SVG development samples remain separately flagged in `developmentArtworks` for provenance, outside the active book/index.

The JPEGs total approximately 11.3 MiB. Source resolution varies; zoom cannot reveal detail absent from the smaller originals. Image optimization/responsive variants can be added later while retaining these untouched sources.
