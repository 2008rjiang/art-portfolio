export type Section = 'paintings' | 'sketches'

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
  processImages?: { image: string; alt: string; width: number; height: number }[]
}

// Imported originals, unchanged. Labels come only from their supplied filenames.
// Dates, physical sizes, media and personal notes await confirmation.
const imported = (id: string, section: Section, filename: string, title: string, width: number, height: number, alt: string): Artwork => ({
  id, section, title, width, height, alt,
  sourceFile: `public/art/${section}/${filename}`,
  image: `/art/${section}/${encodeURIComponent(filename)}`,
  medium: null, size: null, year: null, isSample: false, titleIsProvisional: true,
})

// This is also the stable archive / within-section reading order.
export const artworks: Artwork[] = [
  imported('oil-landscape-study', 'paintings', 'oil study of landscape.jpg', 'Oil study of landscape', 393, 525,
    'Painting of stone cottages beside a reflective pond, with autumn foliage and dark trees.'),
  imported('masquerade', 'paintings', 'masquerade.jpg', 'Masquerade', 637, 525,
    'Still-life painting of decorative masks, a bottle, a folded fan and dice against patterned yellow and red fabric.'),
  imported('fleeting-eternity', 'paintings', 'fleeting eternity.jpg', 'Fleeting eternity', 3424, 4268,
    'Painting of hands surrounding smoke, a skull, a pocket watch, roses and a small bird against a deep blue background.'),
  imported('abstract-acrylic-1', 'paintings', 'abstract acrylic painting.jpg', 'Abstract acrylic painting', 711, 525,
    'Abstract painting of brightly colored arcs, circles, triangles and interlocking shapes on a pale background.'),
  imported('abstract-acrylic-2', 'paintings', 'abstract acrylic painting (2).jpg', 'Abstract acrylic painting (2)', 979, 1239,
    'Painting of geometric bars, circles and blocks casting long shadows across an orange ground.'),
  imported('colorful-abstract', 'paintings', 'colorful abstract.jpg', 'Colorful abstract', 2614, 3346,
    'Textured abstract painting with curved bands, ridges and circular forms in red, blue, purple, yellow and white.'),
  imported('oil-portrait-study', 'paintings', 'oil portrait study of old woman.jpg', 'Oil portrait study of old woman', 387, 525,
    'Portrait painting of an older woman holding a pipe, wearing a headdress, large earrings and layered necklaces.'),
  imported('the-color-of-laughter', 'paintings', 'the color of laughter.jpg', 'The color of laughter', 2444, 3304,
    'Portrait painting of a smiling child holding green sunglasses, with colorful marks across the face and an upraised hand.'),
  imported('self-portrait-in-gold', 'paintings', 'self portrait in gold.jpg', 'Self portrait in gold', 1867, 3727,
    'Long vertical portrait painting of a figure with dark hair, surrounded by gold circles, geometric patterns and colored shapes.'),
  imported('silver', 'sketches', 'silver.jpg', 'Silver', 325, 525,
    'Monochrome drawing of a figure holding an ornate headdress, with elaborate earrings and layered decorative necklaces.'),
  imported('sisters', 'sketches', 'sisters.jpg', 'Sisters', 856, 1239,
    'Monochrome drawing of two figures balancing above a teacup, surrounded by playing cards, a teapot and a pocket watch.'),
]

// Retained development content, deliberately excluded from the active portfolio.
export const developmentArtworks: Artwork[] = [
  {
    id: 'sample-botanical', section: 'paintings', title: 'Botanical still life',
    medium: 'Illustrated placeholder', size: null, year: null,
    image: '/art/paintings/sample-botanical.svg', width: 600, height: 760,
    alt: 'Sample illustration of leafy branches in a glass jar with oranges on an ivory cloth, against a dark green background.',
    isSample: true,
  },
  {
    id: 'sample-lake', section: 'paintings', title: 'By the water',
    medium: 'Illustrated placeholder', size: null, year: null,
    image: '/art/paintings/sample-lake.svg', width: 800, height: 500,
    alt: 'Sample landscape illustration of a quiet blue lake, green hills, and warm clouds.',
    isSample: true,
  },
  {
    id: 'sample-lemons', section: 'paintings', title: 'A little yellow',
    medium: 'Illustrated placeholder', size: null, year: null,
    image: '/art/paintings/sample-lemons.svg', width: 700, height: 460,
    alt: 'Sample still-life illustration of a whole lemon, a cut lemon, and a drinking glass on pale blue cloth.',
    isSample: true,
  },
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
