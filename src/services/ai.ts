import { askAI } from '../lib/ai-client'
import { scoreLabels } from '../lib/scoreUtils'

export async function getInsight(scores: number[], delta: number) {
  // Build labeled score string so the AI actually knows which area is which
  const labeled = scores
    .map((score, i) => `${scoreLabels[i]}: ${score}/10`)
    .join(', ')

  const trend = delta > 0 ? `up ${delta} points` : delta < 0 ? `down ${Math.abs(delta)} points` : 'unchanged'

  const userMessage = `My life balance scores this week: ${labeled}. Overall trend vs last week: ${trend}. Give me a personal 2-3 sentence insight. Name my weakest area by its exact label and suggest one tiny action I can do tonight.`

  const systemPrompt = `You are an empathetic coach for teenagers aged 13-17. Be warm, specific, and actionable. Never be preachy. Keep it to 2-3 sentences max. Use the exact area names given.`

  return askAI(userMessage, systemPrompt)
}
