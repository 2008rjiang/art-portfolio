import type { ReactNode } from 'react'

export function PaperNote({ children, className = '', graph = false }: { children: ReactNode; className?: string; graph?: boolean }) {
  return <div className={`paper-note ${graph ? 'graph-paper' : ''} ${className}`}>{children}</div>
}
