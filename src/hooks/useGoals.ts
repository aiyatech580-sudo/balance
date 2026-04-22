import { useEffect, useMemo, useState } from 'react'

export type Goal = {
  id: string
  title: string
  steps: string[]
  completed: boolean[]
  vision?: string
  daysTarget?: number
  createdAt?: string
  dailyTips?: string[]
}

type AddGoalDetails = {
  steps?: string[]
  vision?: string
  daysTarget?: number
  createdAt?: string
  dailyTips?: string[]
}

const GOALS_KEY = 'rebalance_goals'

const defaultGoals: Goal[] = [
  {
    id: 'goal-ielts',
    title: 'Get 8 on IELTS',
    steps: ['Take a mock test', 'Polish speaking', 'Book the exam'],
    completed: [true, false, false],
  },
  {
    id: 'goal-muscles',
    title: 'Build my muscles',
    steps: ['Draft a workout plan', 'Go to the gym twice'],
    completed: [true, false],
  },
  {
    id: 'goal-steps',
    title: 'Walk 10000 steps',
    steps: ['Walk 20 minutes in morning', 'Add an evening walk'],
    completed: [true, false],
  },
]

// Hook for goals with localStorage persistence.
export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem(GOALS_KEY)
    if (!saved) return defaultGoals

    try {
      const parsed = JSON.parse(saved) as Goal[]
      return Array.isArray(parsed) && parsed.length ? parsed : defaultGoals
    } catch {
      return defaultGoals
    }
  })

  useEffect(() => {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals))
  }, [goals])

  const addGoal = (title: string, details: AddGoalDetails = {}) => {
    const cleaned = title.trim()
    if (!cleaned) return null

    const steps = details.steps ?? ['Split goal into 3 parts', 'Do a 15-minute first step', 'Log one tiny win']

    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      title: cleaned,
      steps,
      completed: steps.map(() => false),
      vision: details.vision,
      daysTarget: details.daysTarget,
      createdAt: details.createdAt ?? new Date().toISOString(),
      dailyTips: details.dailyTips,
    }

    setGoals((current) => [newGoal, ...current])

    return newGoal
  }

  const toggleStep = (goalId: string, stepIndex: number) => {
    setGoals((current) =>
      current.map((goal) => {
        if (goal.id !== goalId) return goal
        return {
          ...goal,
          completed: goal.completed.map((value, index) => (index === stepIndex ? !value : value)),
        }
      }),
    )
  }

  const setGoalSteps = (goalId: string, steps: string[]) => {
    setGoals((current) =>
      current.map((goal) => {
        if (goal.id !== goalId) return goal
        return {
          ...goal,
          steps,
          completed: steps.map(() => false),
        }
      }),
    )
  }

  const totalCompleted = useMemo(
    () => goals.reduce((sum, goal) => sum + goal.completed.filter(Boolean).length, 0),
    [goals],
  )

  return {
    goals,
    totalCompleted,
    addGoal,
    toggleStep,
    setGoalSteps,
  }
}
