import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function devChatApiPlugin(apiKey: string | undefined): Plugin {
  return {
    name: 'dev-chat-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        if (!apiKey || apiKey === 'your_openai_key_here') {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Missing OPENAI_API_KEY on server' }))
          return
        }

        const chunks: Uint8Array[] = []
        for await (const chunk of req) {
          chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
        }

        let payload: { message?: string; messages?: { role: string; content: string }[]; system?: string }
        try {
          payload = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        } catch {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Invalid JSON body' }))
          return
        }

        const { message, messages, system } = payload
        if (!message && (!messages || !Array.isArray(messages))) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Missing "message" or "messages" field' }))
          return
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
          res.statusCode = response.status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: `OpenAI API error: ${text}` }))
          return
        }

        const data = await response.json() as {
          choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }>
        }
        const choice = data.choices?.[0]?.message?.content

        const text =
          typeof choice === 'string'
            ? choice
            : Array.isArray(choice)
              ? choice.map((part) => part?.text ?? '').join('').trim() || "I'm here! Tell me more 💙"
              : "I'm here! Tell me more 💙"

        res.statusCode = 200
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ text }))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), devChatApiPlugin(env.OPENAI_API_KEY)],
  }
})
