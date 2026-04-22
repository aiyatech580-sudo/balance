type ChatMessage = { role: string; content: string }

type Event = {
  httpMethod?: string
  body?: string | null
  headers?: Record<string, string | undefined>
}

type Response = {
  statusCode: number
  headers?: Record<string, string>
  body: string
}

const ipTimestamps = new Map<string, number[]>()
const RATE_LIMIT = 20
const RATE_WINDOW_MS = 60_000

function json(statusCode: number, payload: unknown): Response {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const timestamps = (ipTimestamps.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS)
  if (timestamps.length >= RATE_LIMIT) return true
  timestamps.push(now)
  ipTimestamps.set(ip, timestamps)
  return false
}

export async function handler(event: Event): Promise<Response> {
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Method not allowed' })
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return json(500, { error: 'Missing OPENAI_API_KEY on server' })
  }

  const ip =
    event.headers?.['x-nf-client-connection-ip'] ??
    event.headers?.['client-ip'] ??
    event.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ??
    'unknown'
  if (isRateLimited(ip)) {
    return json(429, { error: 'Too many requests. Please wait a moment.' })
  }

  let body: { message?: string; messages?: ChatMessage[]; system?: string }
  try {
    body = event.body ? JSON.parse(event.body) : {}
  } catch {
    return json(400, { error: 'Invalid JSON body' })
  }

  const { message, messages, system } = body
  if (!message && (!messages || !Array.isArray(messages))) {
    return json(400, { error: 'Missing "message" or "messages" field' })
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
    return json(response.status, { error: `OpenAI API error: ${text}` })
  }

  const data = await response.json()
  const choice = data.choices?.[0]?.message?.content

  const text =
    typeof choice === 'string'
      ? choice
      : Array.isArray(choice)
        ? choice.map((part: { text?: string }) => part?.text ?? '').join('').trim() || "I'm here! Tell me more 💙"
        : "I'm here! Tell me more 💙"

  return json(200, { text })
}
