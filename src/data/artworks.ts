export type Section = 'paintings' | 'sketches'

export type Artwork = {
  id: string
  section: Section
  title: string
  medium: string
  size: string | null
  year: number | null
  image: string
  width: number
  height: number
  alt: string
  isSample: boolean
}

// Original SVG layout samples, not Rachel's artwork or verified portfolio metadata.
export const artworks: Artwork[] = [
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
