import { createContext } from 'react'

export const AboutActions = createContext<((opener: HTMLButtonElement) => void) | null>(null)
