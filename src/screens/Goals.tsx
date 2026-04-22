import { useMemo, useState, useCallback, type FormEvent } from 'react'
import GoalCard from '../components/GoalCard'
import { useGoals, type Goal } from '../hooks/useGoals'
import { askAI } from '../lib/ai-client'
import { useScores } from '../hooks/useScores'
import { getExtremes, scoreLabels } from '../lib/scoreUtils'

type DraftGoal = {
  title: string
  suggestions: string[]
  customHabits: string[]
  vision: string
  daysTarget: number
  dailyTips: string[]
}

const DEFAULT_DAYS = 21

// Atomic Habits framework: Generate identity-based, stacked habits
function generateAtomicHabits(goalTitle: string, weekNumber: number = 1): string[] {
  const title = goalTitle.toLowerCase().trim()
  const isWeek1 = weekNumber <= 1
  const isWeek2 = weekNumber === 2

  const atomicPatterns: Record<string, string[][]> = {
    'exercise': [
      ['Put on workout clothes after breakfast', 'Do 5-minute morning stretch', 'Walk for 10 minutes after lunch'],
      ['Do push-ups before showering', 'Walk while listening to music', 'Do squats during video calls'],
      ['Do 15-minute workout before breakfast', 'Try a new sport or class', 'Exercise with a friend'],
    ],
    'get fit': [
      ['Put on workout clothes after breakfast', 'Do 5-minute morning stretch', 'Walk for 10 minutes after lunch'],
      ['Do push-ups before showering', 'Walk while listening to music', 'Do squats during video calls'],
      ['Do 15-minute workout before breakfast', 'Try a new sport or class', 'Exercise with a friend'],
    ],
    'fitness': [
      ['Put on workout clothes after breakfast', 'Do 5-minute morning stretch', 'Walk for 10 minutes after lunch'],
      ['Do push-ups before showering', 'Walk while listening to music', 'Do squats during video calls'],
      ['Do 15-minute workout before breakfast', 'Try a new sport or class', 'Exercise with a friend'],
    ],
    'study': [
      ['Open textbook right after breakfast', 'Read one page of material', 'Write down 3 key concepts'],
      ['Study for 15 min after lunch', 'Teach concept to someone', 'Create quick study notes'],
      ['Study in library for 1 hour', 'Join a study group', 'Practice exam questions'],
    ],
    'get 8 on ielts': [
      ['Do 10 listening practice questions', 'Read one English article daily', 'Speak 5 min with language app'],
      ['Take practice test section', 'Learn 5 new academic words', 'Write one practice essay'],
      ['Do full practice test', 'Study with IELTS tutor', 'Review all weak areas'],
    ],
    'ielts': [
      ['Do 10 listening practice questions', 'Read one English article daily', 'Speak 5 min with language app'],
      ['Take practice test section', 'Learn 5 new academic words', 'Write one practice essay'],
      ['Do full practice test', 'Study with IELTS tutor', 'Review all weak areas'],
    ],
    'sleep': [
      ['No phone 30 min before bed', 'Set consistent bedtime alarm', 'Dim lights one hour before sleep'],
      ['Track sleep in journal', 'Do 5-min bedtime routine', 'Read instead of scrolling'],
      ['Sleep and wake at same time', 'Exercise to improve sleep', 'Meditate before bed'],
    ],
    'social': [
      ['Text a friend good morning', 'Say hi to one person', 'Spend 10 min with family'],
      ['Have one real conversation', 'Invite someone to lunch', 'Share something vulnerable'],
      ['Organize a hangout', 'Join a club or group', 'Be the first to text'],
    ],
    'creativity': [
      ['Spend 5 min drawing or writing', 'Share one creative idea', 'Try a new craft for 10 min'],
      ['Create something and post it', 'Collaborate on creative work', 'Take photo or sketch daily'],
      ['Finish a creative project', 'Start something ambitious', 'Show your work to others'],
    ],
    'mindfulness': [
      ['Take 3 deep breaths morning', 'Notice one beautiful thing', 'Pause before reacting'],
      ['Do 5-min guided meditation', 'Journal three good things', 'Practice gratitude'],
      ['Meditate for 10 minutes', 'Do body scan before bed', 'Practice mindful eating'],
    ],
    'it career': [
      ['Read one tech article after breakfast', 'Solve one coding task daily', 'Write one learning note in Notion'],
      ['Build one tiny feature each day', 'Review one GitHub repo structure', 'Practice one interview question daily'],
      ['Ship one mini project weekly', 'Publish one progress post weekly', 'Get feedback from one developer'],
    ],
    'programming': [
      ['Open IDE right after breakfast', 'Solve one coding challenge daily', 'Write one code note after practice'],
      ['Build one small app feature', 'Review one codebase pattern daily', 'Refactor one function for clarity'],
      ['Ship one complete mini project', 'Publish one project on GitHub', 'Ask one mentor for review'],
    ],
    'weight loss': [
      ['Drink water before each meal', 'Walk 10 minutes after lunch', 'Add one vegetable to dinner'],
      ['Swap one sugary snack daily', 'Do 15-minute home workout', 'Sleep before midnight 5 days'],
      ['Track meals for consistency', 'Exercise 20 minutes most days', 'Plan healthy meals for week'],
    ],
  }

  // Smart custom fallback: generate based on goal context
  const smartCustomFallback = (goal: string): string[] => {
    // Detect goal type and generate specific habits
    if (goal.includes('exercise') || goal.includes('fit') || goal.includes('workout')) {
      return atomicPatterns['exercise'][isWeek1 ? 0 : isWeek2 ? 1 : 2]
    }
    if (goal.includes('study') || goal.includes('grade') || goal.includes('school')) {
      return atomicPatterns['study'][isWeek1 ? 0 : isWeek2 ? 1 : 2]
    }
    if (
      goal.includes('slim') ||
      goal.includes('weight') ||
      goal.includes('fat') ||
      goal.includes('lose') ||
      goal.includes('healthier body')
    ) {
      return atomicPatterns['weight loss'][isWeek1 ? 0 : isWeek2 ? 1 : 2]
    }
    if (goal.includes('sleep') || goal.includes('rest') || goal.includes('tired')) {
      return atomicPatterns['sleep'][isWeek1 ? 0 : isWeek2 ? 1 : 2]
    }
    if (goal.includes('social') || goal.includes('friend') || goal.includes('lonely')) {
      return atomicPatterns['social'][isWeek1 ? 0 : isWeek2 ? 1 : 2]
    }
    if (goal.includes('creative') || goal.includes('art') || goal.includes('write')) {
      return atomicPatterns['creativity'][isWeek1 ? 0 : isWeek2 ? 1 : 2]
    }
    if (goal.includes('mindful') || goal.includes('calm') || goal.includes('stress')) {
      return atomicPatterns['mindfulness'][isWeek1 ? 0 : isWeek2 ? 1 : 2]
    }
    if (
      goal.includes('it') ||
      goal.includes('developer') ||
      goal.includes('program') ||
      goal.includes('coding') ||
      goal.includes('engineer') ||
      goal.includes('career')
    ) {
      return atomicPatterns['it career'][isWeek1 ? 0 : isWeek2 ? 1 : 2]
    }
    // Generic habit stack if no match
    return [
      'Define one tiny action for today',
      'Do focused work for 10 minutes',
      'Log one concrete win before sleep',
    ]
  }

  const patterns = atomicPatterns[title]
  if (patterns) {
    return patterns[isWeek1 ? 0 : isWeek2 ? 1 : 2]
  }

  return smartCustomFallback(title)
}

function makeFallbackVision(goalTitle: string, daysTarget: number = 21): string {
  return `In ${daysTarget} days, you'll build consistent progress in "${goalTitle}" through tiny daily habits, not willpower.`
}

function normalizeHabits(value: unknown, goalTitle: string): string[] {
  if (!Array.isArray(value)) return generateAtomicHabits(goalTitle)

  const habits = value
    .map((habit) => (typeof habit === 'string' ? habit.trim() : ''))
    .filter(Boolean)
    .slice(0, 5)

  return habits.length >= 3 ? habits : generateAtomicHabits(goalTitle)
}

function makeFallbackDailyTips(goalTitle: string): string[] {
  return [
    `Today: 10 minutes on "${goalTitle}" before lunch.`,
    `Block distractions for one focused 15-minute sprint.`,
    `Finish one tiny deliverable and mark it done.`,
    'Write 3 lines: what worked, what was hard, next step.',
    'Ask one person for feedback on your progress.',
    'Review one example from someone already good at it.',
    'Close the day with one clear task for tomorrow.',
  ]
}

function normalizeDailyTips(value: unknown, goalTitle: string): string[] {
  if (!Array.isArray(value)) return makeFallbackDailyTips(goalTitle)
  const tips = value
    .map((tip) => (typeof tip === 'string' ? tip.trim() : ''))
    .filter(Boolean)
    .slice(0, 14)
  return tips.length >= 5 ? tips : makeFallbackDailyTips(goalTitle)
}

function parseAiPlan(answer: string, goalTitle: string) {
  const parsed = JSON.parse(answer) as {
    habits?: unknown
    days?: unknown
    vision?: unknown
    dailyTips?: unknown
  }

  const habits = normalizeHabits(parsed.habits, goalTitle)
  const days = typeof parsed.days === 'number' && Number.isFinite(parsed.days)
    ? Math.min(90, Math.max(14, Math.round(parsed.days)))
    : DEFAULT_DAYS
  const vision = typeof parsed.vision === 'string' && parsed.vision.trim()
    ? parsed.vision.trim()
    : makeFallbackVision(goalTitle, days)
  const dailyTips = normalizeDailyTips(parsed.dailyTips, goalTitle)

  return { habits, days, vision, dailyTips }
}

// Goals screen with AI habit generation.
export default function Goals() {
  const { goals, addGoal, toggleStep, setGoalSteps } = useGoals()
  const { scores } = useScores()
  const [draft, setDraft] = useState('')
  const [draftGoal, setDraftGoal] = useState<DraftGoal | null>(null)
  const [selectedHabits, setSelectedHabits] = useState<string[]>([])
  const [customInput, setCustomInput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = useCallback((text: string) => {
    setToast(text)
    setTimeout(() => setToast(null), 4000)
  }, [])

  const handleToggleStep = (goal: Goal, stepIndex: number) => {
    toggleStep(goal.id, stepIndex)

    const willBeComplete = goal.completed.map((value, index) => (index === stepIndex ? !value : value))
    const allDone = goal.steps.length > 0 && willBeComplete.every(Boolean)

    if (!allDone) return

    let celebrated: string[] = []
    try {
      const raw = localStorage.getItem('rebalance_celebrated') || '[]'
      const parsed = JSON.parse(raw)
      celebrated = Array.isArray(parsed) ? parsed : []
    } catch {
      celebrated = []
    }
    if (celebrated.includes(goal.id)) return

    askAI(
      `I just completed my goal: "${goal.title}". Give me a 1-sentence celebration and what this says about me.`,
      'You are an enthusiastic teen coach. One sentence max. Use exactly one emoji at the end.',
    ).then((reply) => {
      localStorage.setItem('rebalance_celebrated', JSON.stringify([...celebrated, goal.id]))
      showToast(reply)
    }).catch(() => { /* silent */ })
  }

  const onAddGoal = async (event: FormEvent) => {
    event.preventDefault()

    const title = draft.trim()
    if (!title || isGenerating) return

    setIsGenerating(true)

    const { weakest } = getExtremes(scores, scoreLabels)

    try {
      const answer = await askAI(
        `User's Goal: "${title}"
User's Weakest Life Area (from wheel): ${weakest}

Design 5 ATOMIC HABITS based on these principles from "Atomic Habits":
1. IDENTITY-BASED (not goal-based): Frame habits as identity. E.g., instead of "work out", "I am someone who moves their body"
2. THE 2-MINUTE RULE: Every habit should take 2-5 minutes minimum to start (ultra-low friction)
3. HABIT STACKING: Link new habits to existing routines. E.g., "After breakfast, I [habit]"
4. ENVIRONMENT DESIGN: Suggest making success obvious/easy through environment changes
5. PROGRESSIVE: Week 1 = tiny, Week 2 = medium, Week 3 = harder

Return ONLY valid JSON, no other text:
{
  "habits": [
    "Use this format: 'After [existing habit], [new habit]' OR 'Environment: [setup]' OR '[Action] to build identity of [type of person]'",
    "habit 2",
    "habit 3",
    "habit 4",
    "habit 5"
  ],
  "days": 21,
  "vision": "Frame as identity/person you're becoming, not task completion",
  "dailyTips": [
    "Day-by-day practical tip 1",
    "Day-by-day practical tip 2",
    "Day-by-day practical tip 3",
    "Day-by-day practical tip 4",
    "Day-by-day practical tip 5",
    "Day-by-day practical tip 6",
    "Day-by-day practical tip 7"
  ]
}

EXAMPLES:
- Goal "Exercise": ["Put workout clothes on bed night before", "After breakfast, do 5-min stretch", "Walk to a friend's house instead of driving", "Do push-ups before shower", "Track one workout daily to reinforce identity"]
- Goal "Study more": ["After breakfast, open textbook for 2 min", "Study in library (environment)", "Teach one concept to someone", "Review notes right after class", "Track study time to see progress"]
- Goal "Better sleep": ["No phone 30 min before bed (environment)", "After dinner, dim the lights", "Read 5 pages instead of scrolling", "Set consistent bedtime alarm", "Journal three good things before sleep"]

Constraints:
- 5 habits max, 8 words each max
- Make them SPECIFIC to "${title}"
- Start small (2-min rule), stack to existing routines
- Focus on identity/person becoming, not just task completion
- Relevant to weakest area: ${weakest}
- Days: 14-90 (realistic for building identity)
- dailyTips: 7 short, actionable tips for each day of first week`,
        'You are a habit designer using Atomic Habits principles. Return ONLY valid JSON, no markdown. Frame everything as identity & routine stacking, not generic tasks.',
      )

      const parsed = parseAiPlan(answer, title)
      setDraftGoal({
        title,
        suggestions: parsed.habits,
        customHabits: [],
        vision: parsed.vision,
        daysTarget: parsed.days,
        dailyTips: parsed.dailyTips,
      })
      setSelectedHabits(parsed.habits)
      setCustomInput('')
      setDraft('')
    } catch {
      const fallbackHabits = generateAtomicHabits(title)
      setDraftGoal({
        title,
        suggestions: fallbackHabits,
        customHabits: [],
        vision: makeFallbackVision(title, DEFAULT_DAYS),
        daysTarget: DEFAULT_DAYS,
        dailyTips: makeFallbackDailyTips(title),
      })
      setSelectedHabits(fallbackHabits)
      setCustomInput('')
      setDraft('')
      showToast('AI is unavailable right now. Using a smart backup plan.')
    } finally {
      setIsGenerating(false)
    }
  }

  const toggleHabit = (habit: string) => {
    setSelectedHabits((current) =>
      current.includes(habit)
        ? current.filter((item) => item !== habit)
        : [...current, habit],
    )
  }

  const addCustomHabit = () => {
    const habit = customInput.trim()
    if (!habit || !draftGoal) return

    setDraftGoal((current) => (current ? { ...current, customHabits: [...current.customHabits, habit] } : current))
    setCustomInput('')
  }

  const removeCustomHabit = (habitIndex: number) => {
    setDraftGoal((current) =>
      current
        ? { ...current, customHabits: current.customHabits.filter((_, index) => index !== habitIndex) }
        : current,
    )
  }

  const cancelDraft = () => {
    setDraftGoal(null)
    setSelectedHabits([])
    setCustomInput('')
  }

  const confirmGoal = () => {
    if (!draftGoal) return

    const finalSteps = [...selectedHabits, ...draftGoal.customHabits]
    const createdAt = new Date().toISOString()
    const newGoal = addGoal(draftGoal.title, {
      vision: draftGoal.vision,
      daysTarget: draftGoal.daysTarget,
      createdAt,
      dailyTips: draftGoal.dailyTips,
    })

    if (!newGoal) return

    setGoalSteps(newGoal.id, finalSteps)
    localStorage.setItem(`rebalance_vision_${newGoal.id}`, draftGoal.vision)
    setDraftGoal(null)
    setSelectedHabits([])
    setCustomInput('')
  }

  const completedSummary = useMemo(() => {
    const done = goals.reduce((sum, goal) => sum + goal.completed.filter(Boolean).length, 0)
    const total = goals.reduce((sum, goal) => sum + goal.steps.length, 0)
    return `${done}/${total}`
  }, [goals])

  return (
    <main className="screen app-screen">
      <section className="card top-card stack compact">
        <h2 className="title">Goal lab 🧪</h2>
        <p className="muted">Your progress: {completedSummary}</p>

        {!draftGoal && (
          <form className="row" onSubmit={onAddGoal}>
            <input
              className="pill-input"
              type="text"
              placeholder="Type your goal..."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              disabled={isGenerating}
            />
            <button type="submit" className="gradient-btn small" aria-label="Add goal" disabled={isGenerating}>
              {isGenerating ? 'Generating habits...' : 'Add'}
            </button>
          </form>
        )}
      </section>

      {draftGoal && (
        <section className="card stack">
          <h3>{draftGoal.title}</h3>

          <div className="tip-box">✨ {draftGoal.vision}</div>

          <p className="label">Daily habits (tap to remove):</p>
          {draftGoal.suggestions.map((habit, index) => (
            <div
              key={index}
              className={`habit-chip ${selectedHabits.includes(habit) ? 'selected' : ''}`}
              onClick={() => toggleHabit(habit)}
            >
              {selectedHabits.includes(habit) ? '✓ ' : '○ '}{habit}
            </div>
          ))}

          <p className="label mt-8">Add your own habit:</p>
          <div className="row">
            <input
              className="pill-input"
              type="text"
              placeholder="e.g. read 5 pages before bed"
              value={customInput}
              onChange={(event) => setCustomInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addCustomHabit()
                }
              }}
            />
            <button type="button" className="gradient-btn small" onClick={addCustomHabit}>+</button>
          </div>

          {draftGoal.customHabits.map((habit, index) => (
            <div key={`${habit}-${index}`} className="custom-habit-row">
              <span>✓ {habit}</span>
              <button type="button" className="custom-habit-remove" onClick={() => removeCustomHabit(index)}>✕</button>
            </div>
          ))}

          <div className="draft-actions">
            <button type="button" className="ghost-btn" onClick={cancelDraft}>
              Cancel
            </button>
            <button type="button" className="gradient-btn full" onClick={confirmGoal}>
              Save goal →
            </button>
          </div>
        </section>
      )}

      <section className="stack">
        {goals.map((goal, index) => {
          const completed = goal.completed.filter(Boolean).length
          const accent = index % 3 === 0 ? 'pink' : index % 3 === 1 ? 'purple' : 'peach'
          const daysLeft =
            goal.createdAt && typeof goal.daysTarget === 'number'
              ? Math.max(
                  0,
                  goal.daysTarget - Math.floor((Date.now() - new Date(goal.createdAt).getTime()) / 86400000),
                )
              : undefined

          return (
            <GoalCard
              key={goal.id}
              title={goal.title}
              completed={completed}
              total={goal.steps.length}
              accent={accent}
              vision={goal.vision}
              daysLeft={daysLeft}
            >
              <ul className="checklist">
                {goal.steps.map((step, stepIndex) => (
                  <li key={`${goal.id}-${stepIndex}`}>
                    <label>
                      <input
                        type="checkbox"
                        checked={goal.completed[stepIndex] || false}
                        onChange={() => handleToggleStep(goal, stepIndex)}
                      />
                      <span>{step}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </GoalCard>
          )
        })}
      </section>

      {toast && (
        <div className="toast">{toast}</div>
      )}
    </main>
  )
}