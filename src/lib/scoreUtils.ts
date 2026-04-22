export const scoreLabels = [
  'Study',
  'Health',
  'Family & Relationships',
  'Self-development',
  'Sleep',
  'Rest',
  'Hobbies',
  'Friends',
] as const

export type ScoreLabel = (typeof scoreLabels)[number]
export type ScoreExtreme = { label: ScoreLabel; value: number }
export type BurnoutLevel = 'Low' | 'Medium' | 'High'

export function getAverage(scores: number[]): number {
  if (!scores.length) return 0
  const sum = scores.reduce((total, score) => total + score, 0)
  return Number((sum / scores.length).toFixed(1))
}

export function getExtremes(scores: number[], labels: readonly ScoreLabel[] = scoreLabels) {
  const paired: ScoreExtreme[] = labels.map((label, index) => ({
    label,
    value: scores[index] ?? 0,
  }))

  const sorted = [...paired].sort((a, b) => a.value - b.value)
  const lowest = sorted.slice(0, 2)
  const highest = sorted.slice(-2).reverse()

  return {
    lowest,
    highest,
    weakest: lowest[0]?.label ?? labels[0],
    strongest: highest[0]?.label ?? labels[0],
  }
}

export function getBurnoutLevel(average: number): BurnoutLevel {
  if (average < 4.5) return 'High'
  if (average < 7) return 'Medium'
  return 'Low'
}

export function getBurnoutMessage(level: BurnoutLevel, weakestArea: string) {
  switch (level) {
    case 'High':
      return `High burnout risk. Focus on rest and ${weakestArea.toLowerCase()} for a quick win today.`
    case 'Medium':
      return `Medium burnout risk. Try to protect your energy and add one light action in ${weakestArea.toLowerCase()}.`
    default:
      return 'Low burnout risk. Keep the pace steady and celebrate small wins.'
  }
}
