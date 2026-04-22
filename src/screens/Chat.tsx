import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { askAI } from '../lib/ai-client'
import { isCrisisMessage, CRISIS_RESPONSE } from '../lib/crisis'
import { useScores } from '../hooks/useScores'
import { getExtremes, scoreLabels } from '../lib/scoreUtils'
import { analyzeMentalState } from '../lib/mentalState'

type Message = {
  id: string
  role: 'user' | 'ai'
  text: string
}

type LocationState = { preload?: string } | null

const CHAT_MESSAGES_KEY = 'rebalance_chat_messages'
const CHAT_HISTORY_KEY = 'rebalance_chat_history'

function loadMessages(): Message[] {
  try {
    const saved = localStorage.getItem(CHAT_MESSAGES_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved) as Message[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function loadHistory(): { role: 'user' | 'assistant'; content: string }[] {
  try {
    const saved = localStorage.getItem(CHAT_HISTORY_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function toUserFriendlyError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  const lower = message.toLowerCase()

  if (lower.includes('please wait a moment')) {
    return 'You are sending messages too fast. Wait 3 seconds and try again.'
  }
  if (lower.includes('429') || lower.includes('too many requests')) {
    return 'Too many requests right now. Wait a minute and try again.'
  }
  if (lower.includes('missing openai_api_key')) {
    return 'Server is missing OPENAI_API_KEY. Add it in Netlify/Vercel environment settings.'
  }
  if (lower.includes('openai api error')) {
    return `OpenAI returned an error. ${message}`
  }
  if (lower.includes('failed to fetch')) {
    return 'Network error: cannot reach /api/chat. Check deploy routing and internet.'
  }

  return `Connection error: ${message}`
}

function isEmotionalDistressMessage(text: string): boolean {
  const lower = text.toLowerCase()
  const keywords = [
    'anxiety', 'anxious', 'panic', 'overwhelmed', 'suffering', 'no sleep', 'cant sleep', "can't sleep",
    'insomnia', 'stressed', 'burned out', 'burnout', 'exhausted', 'hopeless',
  ]
  return keywords.some((keyword) => lower.includes(keyword))
}

// Chat screen with quick replies and AI backing.
export default function Chat() {
  const { scores, previousAverage } = useScores()
  const location = useLocation()
  const [messages, setMessages] = useState<Message[]>(loadMessages)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const historyRef = useRef<{ role: 'user' | 'assistant'; content: string }[]>(loadHistory())
  const { weakest } = getExtremes(scores, scoreLabels)
  const mood = localStorage.getItem('rebalance_mood') ?? ''
  const goals = (() => {
    try {
      const goalsRaw = localStorage.getItem('rebalance_goals')
      if (!goalsRaw) return [] as { completed?: boolean[]; steps?: string[] }[]
      const parsed = JSON.parse(goalsRaw) as { completed?: boolean[]; steps?: string[] }[]
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return [] as { completed?: boolean[]; steps?: string[] }[]
    }
  })()
  const goalsCompleted = goals.reduce((sum, goal) => sum + (goal.completed?.filter(Boolean).length ?? 0), 0)
  const goalsTotal = goals.reduce((sum, goal) => sum + (goal.steps?.length ?? 0), 0)
  const mentalState = analyzeMentalState({
    scores,
    previousAverage,
    mood,
    goalsCompleted,
    goalsTotal,
  })

  // Persist messages to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(CHAT_MESSAGES_KEY, JSON.stringify(messages))
    }
  }, [messages])

  // Auto-send preloaded message (e.g. from "overwhelmed" mood redirect)
  useEffect(() => {
    const state = location.state as LocationState
    if (state?.preload) {
      void sendMessage(state.preload)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isTyping) return

    const userMessage: Message = { id: `user-${Date.now()}`, role: 'user', text: trimmed }
    setMessages((current) => [...current, userMessage])
    setInput('')
    setIsTyping(true)

    // Crisis detection — skip API call and show safety resources
    if (isCrisisMessage(trimmed)) {
      const crisisMessage: Message = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        text: CRISIS_RESPONSE,
      }
      setMessages((current) => [...current, crisisMessage])
      setIsTyping(false)
      return
    }

    try {
      // Feed mood from localStorage into the system prompt
      const moodPrefix = mood ? `User's current mood: ${mood}.\n` : ''

      const distressMode = isEmotionalDistressMessage(trimmed)
      const responseStyle = distressMode
        ? `If user shares anxiety, stress, or sleep struggles:
- Start with 1 warm validating sentence.
- Then give 2-3 practical steps for today in natural language (not rigid numbering).
- Include one tiny evening action for sleep.
- End with one short check-in question.
- Keep tone human, kind, and non-judgmental.`
        : `When user asks for help, use a clear action format:
- Core issue in one short sentence.
- Do now (10 minutes): one tiny action.
- Today plan: 2-3 clear steps.
- One short check-in question.`

      const systemPrompt = `${moodPrefix}You are a supportive teen coach focused on solving real problems today.
Current scores (1-10): ${scoreLabels.map((l, i) => `${l}: ${scores[i]}`).join(', ')}.
Weakest area: ${weakest}.
Mental state analysis: level ${mentalState.level}, score ${mentalState.score}/100.
Key drivers: ${mentalState.mainDrivers.join('; ')}.
${responseStyle}
Keep language simple, specific, and practical. Avoid sounding scripted.`

      historyRef.current.push({ role: 'user', content: trimmed })
      const reply = await askAI(trimmed, systemPrompt, historyRef.current)
      historyRef.current.push({ role: 'assistant', content: reply })
      historyRef.current = historyRef.current.slice(-6)
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(historyRef.current))

      const aiMessage: Message = { id: `ai-${Date.now()}`, role: 'ai', text: reply }
      setMessages((current) => [...current, aiMessage])
    } catch (error) {
      const fallback: Message = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        text: toUserFriendlyError(error),
      }
      setMessages((current) => [...current, fallback])
    } finally {
      setIsTyping(false)
    }
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    void sendMessage(input)
  }

  const clearChat = () => {
    setMessages([])
    historyRef.current = []
    localStorage.removeItem(CHAT_MESSAGES_KEY)
    localStorage.removeItem(CHAT_HISTORY_KEY)
  }

  return (
    <main className="screen app-screen chat-screen">
      {messages.length === 0 ? (
        <section className="card hello-card">
          <h2 className="hello-title">AI Coach</h2>
          <div className="hello-bubble">
            I know your current mood and weakest area ({weakest}).
            I can give a clear, tiny plan for today.
          </div>
          <p className="label">What do you want to talk about?</p>
          <div className="quick-replies">
            <button
              type="button"
              className="reply reply-white"
              onClick={() => void sendMessage(`Create a 3-step plan for my weakest area: ${weakest}`)}
            >
              plan for weakest area
            </button>
            <button
              type="button"
              className="reply reply-green"
              onClick={() => void sendMessage(`My mood is ${mood || 'okay'}. Help me regulate and reset today.`)}
            >
              mood reset
            </button>
            <button
              type="button"
              className="reply reply-yellow"
              onClick={() => void sendMessage('Give me one tiny habit for morning, day, and evening.')}
            >
              tiny daily routine
            </button>
            <button
              type="button"
              className="reply reply-white"
              onClick={() => void sendMessage('I need to solve a real problem today. Ask 1 clarifying question, then give me an action plan.')}
            >
              solve real problem
            </button>
          </div>
        </section>
      ) : (
        <section className="chat-messages">
          {messages.map((message) => (
            <article
              key={message.id}
              className={message.role === 'user' ? 'message message-user' : 'message message-ai'}
            >
              {message.text}
            </article>
          ))}

          {isTyping && (
            <div className="typing-indicator" aria-label="AI is typing">
              <span />
              <span />
              <span />
            </div>
          )}
        </section>
      )}

      <form className="chat-input-bar" onSubmit={onSubmit}>
        {messages.length > 0 && (
          <button
            type="button"
            className="ghost-btn"
            onClick={clearChat}
            aria-label="Clear chat history"
          >
            Clear chat
          </button>
        )}
        <input
          className="pill-input"
          type="text"
          placeholder="Write a message..."
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button type="submit" className="send-btn" aria-label="Send message">
          ➜
        </button>
      </form>
    </main>
  )
}
