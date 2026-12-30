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
// Keep IDs, filenames, and image pixel dimensions unchanged for existing images.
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

// Imported originals, unchanged. Labels are left blank until confirmed.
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

// This array sets the archive / within-section reading order.
// Move whole entries to change that order; entering a year does not sort them.
export const artworks: Artwork[] = [
  {
    ...imported(
      'oil-landscape-study', 'paintings', 'oil study of landscape.jpg',
      'Oil study of landscape', 393, 525,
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
      'masquerade', 'paintings', 'masquerade.jpg',
      'Masquerade', 637, 525,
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
      'fleeting-eternity', 'paintings', 'fleeting eternity.jpg',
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
      'abstract-acrylic-1', 'paintings', 'abstract acrylic painting.jpg',
      'Abstract acrylic painting', 711, 525,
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
      'abstract-acrylic-2', 'paintings', 'abstract acrylic painting (2).jpg',
      'Abstract acrylic painting (2)', 979, 1239,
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
      'colorful-abstract', 'paintings', 'colorful abstract.jpg',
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
      'oil-portrait-study', 'paintings', 'oil portrait study of old woman.jpg',
      'Oil portrait study of old woman', 387, 525,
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
      'the-color-of-laughter', 'paintings', 'the color of laughter.jpg',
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
  {
    ...imported(
      'self-portrait-in-gold', 'paintings', 'self portrait in gold.jpg',
      'Self portrait in gold', 1867, 3727,
      'Long vertical portrait painting of a figure with dark hair, surrounded by gold circles, geometric patterns and colored shapes.',
    ),
    medium: 'Oil',
    size: null,
    year: 2025,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
  {
    ...imported(
      'silver', 'sketches', 'silver.jpg',
      'Silver', 325, 525,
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
      'sisters', 'sketches', 'sisters.jpg',
      'Sisters', 856, 1239,
      'Monochrome drawing of two figures balancing above a teacup, surrounded by playing cards, a teapot and a pocket watch.',
    ),
    medium: 'Charcoal',
    size: null,
    year: 2022,
    note: '',
    titleIsProvisional: true,
    awardPhoto: null,
  },
]

// Retained development content, deliberately excluded from the active portfolio.
export const developmentArtworks: Artwork[] = [
  {
    id: 'sample-portrait', section: 'sketches', title: 'Portrait study',
    medium: 'Line drawing placeholder', size: null, year: null,
    image: '/art/sketches/sample-portrait.svg', width: 500, height: 650,
    alt: 'Sample graphite-style contour drawing of a person in profile, with swept-back hair and an upturned face.',
    isSample: true,
  },
  {
    id: 'sample-hands', section: 'sketches', title: 'A study of hands',
    medium: 'Line drawing placeholder', size: null, year: null,
    image: '/art/sketches/sample-hands.svg', width: 500, height: 500,
    alt: 'Sample contour drawing of an open hand, with fine pencil-like construction lines.',
    isSample: true,
  },
  {
    id: 'sample-street', section: 'sketches', title: 'On a walk',
    medium: 'Line drawing placeholder', size: null, year: null,
    image: '/art/sketches/sample-street.svg', width: 500, height: 650,
    alt: 'Sample line drawing of a narrow street with old houses, a small tree, and receding stone steps.',
    isSample: true,
  },
]

export function getArtwork(id: string): Artwork {
  const artwork = artworks.find((item) => item.id === id)
  if (!artwork) throw new Error(`Unknown artwork: ${id}`)
  return artwork
}
