import type { ReactNode } from 'react'

type GoalCardProps = {
  title: string
  completed: number
  total: number
  accent?: 'pink' | 'purple' | 'peach'
  vision?: string
  daysLeft?: number
  children?: ReactNode
}

// Goal card with progress bar.
export default function GoalCard({
  title,
  completed,
  total,
  accent = 'pink',
  vision,
  daysLeft,
  children,
}: GoalCardProps) {
  const percent = Math.max(0, Math.min(100, Math.round((completed / Math.max(total, 1)) * 100)))
  const isComplete = total > 0 && completed >= total

  return (
    <article className={`goal-card goal-card--${accent}`}>
      <div className="goal-card__head">
        <h4>{title}</h4>
        <span>
          {completed}/{total}
        </span>
      </div>
      <div className="goal-progress" aria-label="Goal progress">
        <div className="goal-progress__fill" style={{ width: `${percent}%` }} />
      </div>
      {vision && (
        <p style={{ fontSize: '12px', color: '#9B8AA3', marginTop: '6px', fontStyle: 'italic' }}>
          {vision}
        </p>
      )}
      {typeof daysLeft === 'number' && !isComplete && (
        <span style={{ fontSize: '11px', color: '#C084FC' }}>🗓 {daysLeft} days to go</span>
      )}
      {children}
    </article>
  )
}
