import { isCrisisMessage } from './crisis'
import { getAverage, getExtremes, scoreLabels } from './scoreUtils'

type ChatMessage = {
  role?: 'user' | 'ai'
  text?: string
}

export type MentalStateLevel = 'Stable' | 'Strained' | 'At risk'

export type MentalStateAnalysis = {
  level: MentalStateLevel
  score: number
  summary: string
  mainDrivers: string[]
  actions: string[]
  hasCrisisSignals: boolean
  weakestArea: string
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function readChatMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem('rebalance_chat_messages')
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function getNegativeLanguageScore(messages: ChatMessage[]): number {
  const userTexts = messages
    .filter((message) => message.role === 'user' && typeof message.text === 'string')
    .slice(-8)
    .map((message) => String(message.text).toLowerCase())

  if (!userTexts.length) return 0

  const negativeWords = [
    'tired', 'exhausted', 'hopeless', 'anxious', 'anxiety', 'panic',
    'overwhelmed', 'burned out', 'cant', "can't", 'stuck', 'empty',
    'sad', 'lonely', 'cry', 'stress', 'stressed', 'fail', 'worthless',
  ]

  let hits = 0
  for (const text of userTexts) {
    for (const word of negativeWords) {
      if (text.includes(word)) hits += 1
    }
  }

  return clamp(hits * 2.5, 0, 15)
}

export function analyzeMentalState(input: {
  scores: number[]
  previousAverage: number
  mood: string
  goalsCompleted: number
  goalsTotal: number
}): MentalStateAnalysis {
  const average = getAverage(input.scores)
  const delta = Number((average - input.previousAverage).toFixed(1))
  const extremes = getExtremes(input.scores, scoreLabels)
  const chatMessages = readChatMessages()
  const userTexts = chatMessages
    .filter((message) => message.role === 'user' && typeof message.text === 'string')
    .slice(-5)
    .map((message) => String(message.text))

  const hasCrisisSignals = userTexts.some((text) => isCrisisMessage(text))

  let risk = 0

  // Scores and trend have the highest weight.
  risk += clamp((7 - average) * 8, 0, 40)
  if (delta < 0) risk += clamp(Math.abs(delta) * 6, 0, 18)

  // Mood is a strong short-term indicator.
  if (input.mood === 'overwhelmed') risk += 18
  else if (input.mood === 'drained') risk += 12
  else if (input.mood === 'okay') risk += 5

  // Goal progress indicates agency and routine stability.
  const completionRate = input.goalsTotal > 0 ? input.goalsCompleted / input.goalsTotal : 0
  risk += clamp((1 - completionRate) * 10, 0, 10)

  // Recent language signals.
  risk += getNegativeLanguageScore(chatMessages)

  if (hasCrisisSignals) risk = Math.max(risk, 85)

  const score = Math.round(clamp(100 - risk, 0, 100))
  const level: MentalStateLevel =
    score >= 70 ? 'Stable' : score >= 45 ? 'Strained' : 'At risk'

  const mainDrivers: string[] = []
  if (average < 5.5) mainDrivers.push(`Low overall balance (${average}/10)`)
  if (delta < 0) mainDrivers.push(`Negative trend this week (${delta})`)
  if (input.mood === 'overwhelmed' || input.mood === 'drained') {
    mainDrivers.push(`Current mood: ${input.mood}`)
  }
  if (input.goalsTotal > 0 && completionRate < 0.35) {
    mainDrivers.push('Low goal follow-through recently')
  }
  if (getNegativeLanguageScore(chatMessages) >= 8) {
    mainDrivers.push('Recent chat language shows higher stress load')
  }
  if (!mainDrivers.length) {
    mainDrivers.push('No strong destabilizing signals right now')
  }

  const actions = [
    `Protect energy in ${extremes.weakest} with one 10-minute action.`,
    'Do one tiny task now, then send a quick check-in in AI Coach.',
    'Keep evening wind-down simple: no screen 30 minutes before sleep.',
  ]

  const summary =
    level === 'Stable'
      ? 'You are relatively stable now. Focus on consistency, not intensity.'
      : level === 'Strained'
        ? 'Stress is building up. Use a low-friction plan today to prevent overload.'
        : 'You are in a vulnerable state right now. Keep tasks tiny and seek real support if things escalate.'

  return {
    level,
    score,
    summary,
    mainDrivers,
    actions,
    hasCrisisSignals,
    weakestArea: extremes.weakest,
  }
}
