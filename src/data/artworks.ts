export type Section = 'paintings' | 'sketches'

export type ArtworkImage = {
  image: string
  alt: string
  width: number
  height: number
}

export type AwardPhoto = ArtworkImage & {
  caption?: string
}

export type Artwork = {
  id: string
  section: Section
  title: string
  medium: string | null
  size: string | null
  year: number | null
  image: string
  width: number
  height: number
  alt: string
  isSample: boolean
  titleIsProvisional?: boolean
  sourceFile?: string
  note?: string
  processImages?: ArtworkImage[]
  awardPhoto?: AwardPhoto | null
}

// HOW TO FILL IN EACH ARTWORK
//
// Edit the display title inside imported(...), if desired.
// Fill in the fields immediately below that call:
//   medium: 'Oil'          Use consistent names: Oil, Acrylic, Charcoal, Pencil.
//   size: '12 × 16 in'     Physical width × height, with units.
//   year: 2024            A number without quotes.
//   note: 'Your note.'    Optional personal context or a description.
//
// Leave unknown medium, size, or year values as null, without quotes.
// Leave note as '' if you do not want a note. For a note containing an
// apostrophe, use double quotes, for example: note: "My sister's portrait."
// Set titleIsProvisional to false once you have confirmed the display title.
// Keep IDs stable. Match filename capitalization exactly. Pixel width/height
// must describe the current image file; physical artwork size is separate.
//
// OPTIONAL AWARD PHOTO
// Leave awardPhoto as null when there is no photo to include.
// Otherwise, put the photo in public/art/awards/ and replace that artwork's
// awardPhoto: null with an object like this (all values below are examples):
//
// awardPhoto: {
//   image: '/art/awards/example-award.jpg',
//   alt: 'Award certificate for this artwork.',
//   width: 1200,
//   height: 1600,
//   caption: 'Award name, organization, year',
// },
//
// Use the photo's actual pixel width and height. The caption is optional.
// Public image URLs start with /art/, not /public/art/.
// This field stores the photo data; the artwork page must render awardPhoto
// for the image and caption to appear on the website.

// Exact case-sensitive original filenames. Existing titles/metadata are retained.
// New titles/alt labels use filenames only; unknown descriptive metadata stays null.
const imported = (
  id: string,
  section: Section,
  filename: string,
  title: string,
  width: number,
  height: number,
  alt: string,
): Artwork => ({
  id,
  section,
  title,
  width,
  height,
  alt,
  sourceFile: `public/art/${section}/${filename}`,
  image: `/art/${section}/${encodeURIComponent(filename)}`,
  medium: null,
  size: null,
  year: null,
  isSample: false,
  titleIsProvisional: true,
})

// Source order breaks equal-year/undated ties and orders the gallery remainder.
// The notebook derives newest-first order from confirmed years before pagination.
// HEIC originals are referenced as supplied; browser-compatible copies are separate work.
export const artworks: Artwork[] = [
  {
    ...imported(
      'oil-landscape-study', 'paintings', 'Oil Study of Landscape.HEIC',
      'Oil study of landscape', 2289, 3054,
      'Painting of stone cottages beside a reflective pond, with autumn foliage and dark trees.',
    ),
    medium: 'Oil',
    size: null,
    year: 2023,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'masquerade', 'paintings', 'Masquerade.HEIC',
      'Masquerade', 3347, 2757,
      'Still-life painting of decorative masks, a bottle, a folded fan and dice against patterned yellow and red fabric.',
    ),
    medium: 'Oil',
    size: null,
    year: 2022,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'fleeting-eternity', 'paintings', 'Fleeting Eternity.heic',
      'Fleeting eternity', 3424, 4268,
      'Painting of hands surrounding smoke, a skull, a pocket watch, roses and a small bird against a deep blue background.',
    ),
    medium: 'Oil',
    size: null,
    year: 2024,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'abstract-acrylic-1', 'paintings', 'Abstract Acrylic Painting.HEIC',
      'Abstract acrylic painting', 3761, 2779,
      'Abstract painting of brightly colored arcs, circles, triangles and interlocking shapes on a pale background.',
    ),
    medium: 'Acrylic',
    size: null,
    year: 2022,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'abstract-acrylic-2', 'paintings', 'Abstract Acrylic Painting (2).HEIC',
      'Abstract acrylic painting (2)', 2460, 3126,
      'Painting of geometric bars, circles and blocks casting long shadows across an orange ground.',
    ),
    medium: 'Acrylic',
    size: null,
    year: 2022,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'colorful-abstract', 'paintings', 'Colorful Abstract.HEIC',
      'Colorful abstract', 2614, 3346,
      'Textured abstract painting with curved bands, ridges and circular forms in red, blue, purple, yellow and white.',
    ),
    medium: 'Mixed Media',
    size: null,
    year: 2024,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'oil-portrait-study', 'paintings', 'Oil Portrait Study.HEIC',
      'Oil portrait study of old woman', 2747, 3719,
      'Portrait painting of an older woman holding a pipe, wearing a headdress, large earrings and layered necklaces.',
    ),
    medium: 'Oil',
    size: null,
    year: 2023,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'the-color-of-laughter', 'paintings', 'The Color of Laughter.HEIC',
      'The color of laughter', 2444, 3304,
      'Portrait painting of a smiling child holding green sunglasses, with colorful marks across the face and an upraised hand.',
    ),
    medium: 'Oil',
    size: null,
    year: 2024,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  // {
  //   ...imported(
  //     'self-portrait-in-gold', 'paintings', 'self portrait in gold.jpg',
  //     'Self portrait in gold', 1867, 3727,
  //     'Long vertical portrait painting of a figure with dark hair, surrounded by gold circles, geometric patterns and colored shapes.',
  //   ),
  //   medium: 'Oil',
  //   size: null,
  //   year: 2025,
  //   note: '',
  //   titleIsProvisional: true,
  //   awardPhoto: null,
  // },
  {
    ...imported(
      'oil-metal-study', 'paintings', 'Oil Metal Study.HEIC',
      'Oil Metal Study', 3661, 2928,
      'Oil Metal Study',
    ),
    medium: 'Oil',
    size: null,
    year: 2022,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'oil-study', 'paintings', 'Oil Study.HEIC',
      'Oil Study', 2705, 3447,
      'Oil Study',
    ),
    medium: 'Oil',
    size: null,
    year: 2021,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'oil-study-2', 'paintings', 'Oil Study(2).HEIC',
      'Oil Study(2)', 3581, 2803,
      'Oil Study(2)',
    ),
    medium: 'Oil',
    size: null,
    year: 2021,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'oil-study-3', 'paintings', 'Oil Study(3).HEIC',
      'Oil Study(3)', 3578, 2832,
      'Oil Study(3)',
    ),
    medium: 'Oil',
    size: null,
    year: 2021,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'oil-study-4', 'paintings', 'Oil Study(4).HEIC',
      'Oil Study(4)', 2885, 3632,
      'Oil Study(4)',
    ),
    medium: 'Oil',
    size: null,
    year: 2022,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'silver', 'sketches', 'Silver.HEIC',
      'Silver', 1980, 3189,
      'Monochrome drawing of a figure holding an ornate headdress, with elaborate earrings and layered decorative necklaces.',
    ),
    medium: 'Charcoal',
    size: null,
    year: 2023,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'balance', 'sketches', 'Balance.JPG',
      'Balance', 2455, 3928,
      'Balance',
    ),
    medium: 'Charcoal',
    size: null,
    year: 2021,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'sisters', 'sketches', 'Sisters.HEIC',
      'Sisters', 2589, 3746,
      'Monochrome drawing of two figures balancing above a teacup, surrounded by playing cards, a teapot and a pocket watch.',
    ),
    medium: 'Charcoal',
    size: null,
    year: 2022,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'bust-sketch', 'sketches', 'Bust Sketch.HEIC',
      'Bust Sketch', 2572, 3667,
      'Bust Sketch',
    ),
    medium: 'Pencil',
    size: null,
    year: 2020,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'bust-sketch-2', 'sketches', 'Bust Sketch(2).HEIC',
      'Bust Sketch(2)', 2538, 3684,
      'Bust Sketch(2)',
    ),
    medium: 'Pencil',
    size: null,
    year: 2020,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'bust-sketch-3', 'sketches', 'Bust Sketch(3).HEIC',
      'Bust Sketch(3)', 2736, 3838,
      'Bust Sketch(3)',
    ),
    medium: 'Pencil',
    size: null,
    year: 2021,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'bust-sketch-5', 'sketches', 'Bust Sketch (5).HEIC',
      'Bust Sketch (5)', 2575, 3390,
      'Bust Sketch (5)',
    ),
    medium: 'Pencil',
    size: null,
    year: 2024,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'car-sketch', 'sketches', 'Car Sketch.HEIC',
      'Car Sketch', 2511, 3194,
      'Car Sketch',
    ),
    medium: 'Pencil',
    size: null,
    year: 2020,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'sketch-portrait-study', 'sketches', 'Sketch Portrait Study.HEIC',
      'Sketch Portrait Study', 2303, 3513,
      'Sketch Portrait Study',
    ),
    medium: 'Pencil',
    size: null,
    year: 2022,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'sketch-study', 'sketches', 'Sketch Study.HEIC',
      'Sketch Study', 3513, 2784,
      'Sketch Study',
    ),
    medium: 'Pencil',
    size: null,
    year: 2021,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'sketch-study-2', 'sketches', 'Sketch Study(2).HEIC',
      'Sketch Study(2)', 2460, 3715,
      'Sketch Study(2)',
    ),
    medium: 'Pencil',
    size: null,
    year: 2021,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
]

// The earlier development SVGs were removed from public/art. Keep the export
// compatible, without retaining broken image paths or adding samples to the book.
export const developmentArtworks: Artwork[] = []

export function getArtwork(id: string): Artwork {
  const artwork = artworks.find((item) => item.id === id)
  if (!artwork) throw new Error(`Unknown artwork: ${id}`)
  return artwork
}
