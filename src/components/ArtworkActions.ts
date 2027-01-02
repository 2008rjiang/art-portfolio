import { createContext } from 'react'

export type OpenArtwork = (id: string, opener: HTMLButtonElement, source: 'featured' | 'book') => void
export const ArtworkActions = createContext<OpenArtwork | null>(null)
