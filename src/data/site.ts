export const site = {
  name: 'Rachel Jiang',
  tagline: 'Paintings & sketches',
  sharing: {
    description: 'Paintings and sketches by Rachel Jiang, collected in a green clothbound notebook. Explore the artwork and meet the artist.',
    image: '/social-preview.jpg',
    imageAlt: 'Rachel Jiang’s open green sketchbook, with layered paper stationery and a collage of three original artworks.',
  },
  introduction: 'A few things I’ve made and noticed.',
  bio: 'I’m Rachel, an Electrical and Computer Engineering student at Duke. This notebook brings together my paintings and sketches.',
  // Keep up to three short facts; remove entries to hide them.
  funFacts: ['I play flute.'],
  // Add a local image path and a useful description together, or leave null.
  portrait: null as { src: string; alt: string } | null,
  welcome: 'hello!',
  // Add your real email address and résumé URL here. Null values stay hidden.
  email: 'r.jiang@duke.edu',
  resumeUrl: null as string | null,
  isPrototype: true,
}
