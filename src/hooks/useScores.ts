import { useEffect, useMemo, useState } from 'react'
import { getAverage, scoreLabels } from '../lib/scoreUtils'

const SCORE_KEY = 'rebalance_scores'
const PREVIOUS_AVERAGE_KEY = 'rebalance_previous_average'
const PREVIOUS_SCORES_KEY = 'rebalance_previous_scores'
const LAST_SAVED_DATE_KEY = 'rebalance_last_saved_date'

const defaultScores = [8, 5, 7, 6, 4, 5, 7, 6]

// Manage wheel-of-life scores with persistence.
export function useScores() {
  const isFirstTime = localStorage.getItem(LAST_SAVED_DATE_KEY) === null

  const [scores, setScores] = useState<number[]>(() => {
    const saved = localStorage.getItem(SCORE_KEY)
    if (!saved) return defaultScores

    try {
      const parsed = JSON.parse(saved) as number[]
      return parsed.length === 8 ? parsed : defaultScores
    } catch {
      return defaultScores
    }
  })

  const average = useMemo(() => getAverage(scores), [scores])

  const [previousAverage, setPreviousAverage] = useState<number>(() => {
    const saved = localStorage.getItem(PREVIOUS_AVERAGE_KEY)
    if (!saved) {
      return Number((average + 0.5).toFixed(1))
    }

    const value = Number(saved)
    return Number.isFinite(value) ? value : Number((average + 0.5).toFixed(1))
  })

  const [previousScores, setPreviousScores] = useState<number[] | null>(() => {
    const saved = localStorage.getItem(PREVIOUS_SCORES_KEY)
    if (!saved) return null
    try {
      const parsed = JSON.parse(saved) as number[]
      return Array.isArray(parsed) && parsed.length === 8 ? parsed : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    localStorage.setItem(SCORE_KEY, JSON.stringify(scores))
  }, [scores])

  const setScoreByIndex = (index: number, value: number) => {
    setScores((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)))
  }

  const refreshBaseline = () => {
    localStorage.setItem(PREVIOUS_AVERAGE_KEY, String(average))
    setPreviousAverage(average)

    localStorage.setItem(PREVIOUS_SCORES_KEY, JSON.stringify(scores))
    setPreviousScores([...scores])

    localStorage.setItem(LAST_SAVED_DATE_KEY, new Date().toISOString())
  }

  return {
    scores,
    average,
    previousAverage,
    previousScores,
    isFirstTime,
    setScoreByIndex,
    refreshBaseline,
    scoreLabels,
  }
}
