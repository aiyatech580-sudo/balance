import type { VercelRequest, VercelResponse } from '@vercel/node'

// Simple in-memory rate limiter per IP (resets on cold start)
const ipTimestamps = new Map<string, number[]>()
const RATE_LIMIT = 20 // max requests
const RATE_WINDOW_MS = 60_000 // per minute

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const timestamps = (ipTimestamps.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS)
  if (timestamps.length >= RATE_LIMIT) return true
  timestamps.push(now)
  ipTimestamps.set(ip, timestamps)
  return false
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ?? 'unknown'
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a moment.' })
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing OPENAI_API_KEY on server' })
  }

  const { message, messages, system } = req.body as {
    message?: string
    messages?: { role: string; content: string }[]
    system?: string
  }

  if (!message && (!messages || !Array.isArray(messages))) {
    return res.status(400).json({ error: 'Missing "message" or "messages" field' })
  }

  const systemPrompt =
    system ||
    `You are an empathetic AI assistant for teenagers aged 13-17.
Help them deal with burnout, set goals, and find balance.
Reply in 2-3 sentences max. Be warm, friendly, use simple language.
You can use emojis. Respond in the same language the user writes in.`

  const chatMessages = messages
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message! },
      ]

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4.1-mini',
      max_tokens: 300,
      temperature: 0.7,
      messages: chatMessages,
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    return res.status(response.status).json({ error: `OpenAI API error: ${text}` })
  }

  const data = await response.json()
  const choice = data.choices?.[0]?.message?.content
  let text: string
  if (typeof choice === 'string') {
    text = choice
  } else if (Array.isArray(choice)) {
    text =
      choice.map((part: { text?: string }) => part?.text ?? '').join('').trim() ||
      "I'm here! Tell me more 💙"
  } else {
    text = "I'm here! Tell me more 💙"
  }

  return res.status(200).json({ text })
}
