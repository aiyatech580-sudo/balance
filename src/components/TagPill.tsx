import type { ReactNode } from 'react'

type TagPillProps = {
  children: ReactNode
  tone: 'green' | 'yellow' | 'red'
}

// Colored tag for growth/decline areas.
export default function TagPill({ children, tone }: TagPillProps) {
  return <span className={`tag-pill tag-pill--${tone}`}>{children}</span>
}
