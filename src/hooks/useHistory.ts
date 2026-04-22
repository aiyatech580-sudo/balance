import { useEffect, useState } from 'react'
import { getAverage } from '../lib/scoreUtils'

const HISTORY_KEY = 'rebalance_history'
const WEEKS_TO_KEEP = 4

export type HistoryPoint = {
  week: number
  average: number
  savedDate: string
}

function getCurrentISOWeek(): number {
  const date = new Date()
  // ISO week: Monday is the first day; week 1 contains Jan 4th
  const tmp = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  // Set to nearest Thursday: current date + 4 - day number (Mon=1..Sun=7)
  const day = tmp.getDay() || 7
  tmp.setDate(tmp.getDate() + 4 - day)
  const yearStart = new Date(tmp.getFullYear(), 0, 1)
  return Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

// Store last 4 weekly averages in localStorage, one entry per ISO week.
export function useHistory(currentScores: number[]) {
  const [history, setHistory] = useState<HistoryPoint[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY)
      if (!saved) return []
      const parsed = JSON.parse(saved) as HistoryPoint[]
      return Array.isArray(parsed) ? parsed.slice(0, WEEKS_TO_KEEP) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    const nextAverage = getAverage(currentScores)
    const currentWeek = getCurrentISOWeek()

    setHistory((current) => {
      const existingIndex = current.findIndex((point) => point.week === currentWeek)

      let updated: HistoryPoint[]
      if (existingIndex !== -1) {
        // Update the existing entry for this week
        updated = current.map((point, i) =>
          i === existingIndex ? { ...point, average: nextAverage } : point,
        )
      } else {
        // New week — prepend and cap at 4
        const entry: HistoryPoint = {
          week: currentWeek,
          average: nextAverage,
          savedDate: new Date().toISOString(),
        }
        updated = [entry, ...current].slice(0, WEEKS_TO_KEEP)
      }

      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
      return updated
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentScores.join(',')])

  return history
}
