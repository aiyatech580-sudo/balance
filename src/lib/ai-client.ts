const MIN_INTERVAL_MS = 3000
let lastCallTime = 0

// Helper for calling OpenAI via the Vercel serverless proxy at /api/chat.
// Rate-limited: rejects if called more than once per 3 seconds.
export async function askAI(
  userMessage: string,
  systemPrompt?: string,
  messages?: { role: string; content: string }[],
): Promise<string> {
  const now = Date.now()
  if (now - lastCallTime < MIN_INTERVAL_MS) {
    throw new Error('Please wait a moment before sending another request.')
  }
  lastCallTime = now

  const body: Record<string, unknown> = { system: systemPrompt }

  if (messages) {
    body.messages = messages
  } else {
    body.message = userMessage
  }

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const raw = await response.text()
    let message = raw

    try {
      const parsed = JSON.parse(raw) as { error?: string }
      if (typeof parsed.error === 'string' && parsed.error.trim()) {
        message = parsed.error.trim()
      }
    } catch {
      // keep raw text if response is not JSON
    }

    throw new Error(`API error (${response.status}): ${message}`)
  }

  const data = await response.json()
  return data.text ?? "I'm here! Tell me more 💙"
}
