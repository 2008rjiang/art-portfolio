import { useSyncExternalStore } from 'react'
import type { ReadingMode } from '../lib/bookState'

const phoneQuery = '(max-width: 760px)'
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(phoneQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}
const getSnapshot = () => window.matchMedia(phoneQuery).matches

export function useReadingMode(): ReadingMode {
  return useSyncExternalStore(subscribe, getSnapshot, () => false) ? 'single' : 'spread'
}
