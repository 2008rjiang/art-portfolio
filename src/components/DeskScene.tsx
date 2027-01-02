import type { ReactNode } from 'react'

export function DeskScene({ children, inactive = false }: { children: ReactNode; inactive?: boolean }) {
  return <div className="desk-scene" inert={inactive}>{children}</div>
}
