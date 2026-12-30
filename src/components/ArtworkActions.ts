import { createContext } from 'react'

export type OpenArtwork = (id: string, opener: HTMLButtonElement) => void
export const ArtworkActions = createContext<OpenArtwork | null>(null)
