import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GoalCard from '../components/GoalCard'
import MoodSelector from '../components/MoodSelector'
import TagPill from '../components/TagPill'
import { useGoals } from '../hooks/useGoals'
import { useScores } from '../hooks/useScores'
import { useHistory } from '../hooks/useHistory'
import { getBurnoutLevel, getBurnoutMessage, getExtremes, scoreLabels } from '../lib/scoreUtils'
import { askAI } from '../lib/ai-client'
import { analyzeMentalState } from '../lib/mentalState'

const USER_KEY = 'rebalance_user'
const MOOD_KEY = 'rebalance_mood'

// Home screen: mood, goals, dynamic tags, burnout badge.
export default function Home() {
  const navigate = useNavigate()
  const { goals } = useGoals()
  const { scores, average, previousAverage } = useScores()
  const history = useHistory(scores)
  const [selectedMood, setSelectedMood] = useState(() => localStorage.getItem(MOOD_KEY) || 'energized')
  const [weeklySummary, setWeeklySummary] = useState(() => localStorage.getItem('rebalance_weekly_summary') || '')
  const [currentProblem, setCurrentProblem] = useState('')
  const summaryFetched = useRef(false)

  const extremes = useMemo(() => getExtremes(scores, scoreLabels), [scores])

  useEffect(() => {
    if (summaryFetched.current) return
    summaryFetched.current = true

    const now = new Date()
    const tmp = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const day = tmp.getDay() || 7
    tmp.setDate(tmp.getDate() + 4 - day)
    const yearStart = new Date(tmp.getFullYear(), 0, 1)
    const currentWeek = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
    const lastWeek = localStorage.getItem('rebalance_last_summary_week')
    if (String(currentWeek) === lastWeek || history.length < 2) return

    const weekList = history.slice().reverse().map((p, i) => `Week ${i + 1}: ${p.average}`).join(', ')
    const msg = `My balance averages by week: ${weekList}. Weakest area: ${extremes.weakest}. Write a 2-sentence encouraging weekly recap and one focus for this week.`
    const sys = 'You are a teen coach. Be warm and specific. Max 2 sentences.'

    askAI(msg, sys).then((reply) => {
      setWeeklySummary(reply)
      localStorage.setItem('rebalance_weekly_summary', reply)
      localStorage.setItem('rebalance_last_summary_week', String(currentWeek))
    }).catch(() => { /* keep stale summary if any */ })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const userName = useMemo(() => {
    try {
      const raw = localStorage.getItem(USER_KEY)
      if (!raw) return 'there'
      return JSON.parse(raw).name || 'there'
    } catch {
      return 'there'
    }
  }, [])

  const moodItems = [
    { id: 'energized', emoji: '⚡️', label: 'energized', tone: 'pink' as const },
    { id: 'okay', emoji: '🙂', label: 'okay', tone: 'peach' as const },
    { id: 'drained', emoji: '😮‍💨', label: 'drained', tone: 'purple' as const },
    { id: 'overwhelmed', emoji: '🌧️', label: 'overwhelmed', tone: 'purple' as const },
  ]

  const setMood = (id: string) => {
    setSelectedMood(id)
    localStorage.setItem(MOOD_KEY, id)
    // Crisis-aware: route overwhelmed users to chat with a supportive prompt pre-loaded
    if (id === 'overwhelmed') {
      navigate('/chat', { state: { preload: "I'm feeling overwhelmed right now" } })
    }
  }

  const primaryGoals = goals.slice(0, 3)
  const todayGoalTip = useMemo(() => {
    const activeGoal = goals.find((goal) => goal.steps.length > 0 && goal.completed.some((done) => !done))
    if (!activeGoal) return null
    const tips = activeGoal.dailyTips?.filter(Boolean) ?? []
    if (!tips.length) return null
    const start = activeGoal.createdAt ? new Date(activeGoal.createdAt).getTime() : Date.now()
    const dayIndex = Math.max(0, Math.floor((Date.now() - start) / 86400000))
    return {
      title: activeGoal.title,
      tip: tips[dayIndex % tips.length],
    }
  }, [goals])

  const burnoutLevel = getBurnoutLevel(average)
  const burnoutCopy = getBurnoutMessage(burnoutLevel, extremes.weakest)
  const goalsCompleted = goals.reduce((sum, goal) => sum + goal.completed.filter(Boolean).length, 0)
  const goalsTotal = goals.reduce((sum, goal) => sum + goal.steps.length, 0)
  const mentalState = useMemo(
    () =>
      analyzeMentalState({
        scores,
        previousAverage,
        mood: selectedMood,
        goalsCompleted,
        goalsTotal,
      }),
    [scores, previousAverage, selectedMood, goalsCompleted, goalsTotal],
  )
  const aiDailyFocusPrompt = `Help me create a tiny plan for today. My mood is ${selectedMood}. My weakest life area is ${extremes.weakest}. Give me 3 small actions I can do today and one short encouragement.`
  const aiProblemSolverPrompt = `I need help solving this problem today: "${currentProblem.trim()}". My mood is ${selectedMood}. My weakest life area is ${extremes.weakest}. Make a practical action plan I can actually do today.`

  return (
    <main className="screen app-screen">
      <section className="card top-card">
        <div className="topbar">
          <button type="button" className="icon-btn" aria-label="Open menu">
            ☰
          </button>
          <div className="avatar">{userName.slice(0, 2).toUpperCase()}</div>
        </div>

        <h2 className="title">Welcome back, <strong>{userName}!</strong></h2>
        <p className="muted">How are you feeling today?</p>

        <MoodSelector items={moodItems} selected={selectedMood} onSelect={setMood} />
        <button
          type="button"
          className="gradient-btn full"
          style={{ marginTop: '0.9rem' }}
          onClick={() => navigate('/chat', { state: { preload: aiDailyFocusPrompt } })}
        >
          Get my AI plan for today
        </button>
      </section>

      <section className="card stack compact">
        <p className="label">What problem do you want to solve now?</p>
        <div className="row">
          <input
            className="pill-input"
            type="text"
            placeholder="e.g. I can't focus on studying"
            value={currentProblem}
            onChange={(event) => setCurrentProblem(event.target.value)}
          />
          <button
            type="button"
            className="gradient-btn small"
            onClick={() => {
              const trimmed = currentProblem.trim()
              if (!trimmed) return
              navigate('/chat', { state: { preload: aiProblemSolverPrompt } })
              setCurrentProblem('')
            }}
          >
            Solve
          </button>
        </div>
      </section>

      <section className="card stack compact">
        <p className="label">Mental state analysis (AI)</p>
        <div className={`state-badge state-badge--${mentalState.level.toLowerCase().replace(' ', '-')}`}>
          {mentalState.level} · {mentalState.score}/100
        </div>
        <p className="muted">{mentalState.summary}</p>
        {mentalState.hasCrisisSignals && (
          <div className="tip-box">
            Important: crisis-like language detected in recent messages. If you feel unsafe right now, contact local emergency services or visit findahelpline.com.
          </div>
        )}
        <p className="label">Main drivers:</p>
        <div className="stack compact">
          {mentalState.mainDrivers.map((driver) => (
            <small key={driver} className="muted">- {driver}</small>
          ))}
        </div>
        <button
          type="button"
          className="gradient-btn small"
          onClick={() =>
            navigate('/chat', {
              state: {
                preload: `Use this analysis to build today's recovery plan: level ${mentalState.level}, score ${mentalState.score}/100, weakest area ${mentalState.weakestArea}. Include one task for now, one for daytime, one for evening.`,
              },
            })
          }
        >
          Build plan from analysis
        </button>
      </section>

      {weeklySummary && (
        <section className="card tip-box">
          <p className="label">AI weekly recap ✨</p>
          <p>{weeklySummary}</p>
        </section>
      )}

      {todayGoalTip && (
        <section className="card tip-box">
          <p className="label">Today's AI advice</p>
          <p><strong>{todayGoalTip.title}:</strong> {todayGoalTip.tip}</p>
        </section>
      )}

      <section className="section-head">
        <h3>Goals (with AI habits):</h3>
        <button type="button" className="pill-mini" onClick={() => navigate('/goals')}>
          + add a new goal
        </button>
      </section>

      {primaryGoals.length === 0 ? (
        <section className="card tip-box">
          <p className="label">🎯 Your first goal</p>
          <p>
            Your weakest area right now is <strong>{extremes.weakest}</strong>.
            Start by creating a goal to improve it! We'll use Atomic Habits to build tiny, daily habits
            that actually stick.
          </p>
          <button
            type="button"
            className="gradient-btn full"
            style={{ marginTop: '1rem' }}
            onClick={() => navigate('/goals')}
          >
            Create your first goal →
          </button>
        </section>
      ) : (
        <section className="stack">
          {primaryGoals.map((goal, index) => (
            <GoalCard
              key={goal.id}
              title={goal.title}
              completed={goal.completed.filter(Boolean).length}
              total={goal.steps.length}
              accent={index === 1 ? 'purple' : index === 2 ? 'peach' : 'pink'}
            />
          ))}
        </section>
      )}

      <section className="stack compact">
        <div className="badge-row">
          <span className={`burnout-badge burnout-badge--${burnoutLevel.toLowerCase()}`}>
            Burnout: {burnoutLevel}
          </span>
          <small className="muted">{burnoutCopy}</small>
        </div>

        <p className="label">Growing here:</p>
        <div className="tags-row">
          {extremes.highest.map((item) => (
            <TagPill key={item.label} tone="green">
              {item.label} +{item.value}
            </TagPill>
          ))}
        </div>

        <p className="label">Gave up on:</p>
        <div className="tags-row">
          {extremes.lowest.map((item) => (
            <TagPill key={item.label} tone="red">
              {item.label} {item.value}
            </TagPill>
          ))}
        </div>

        <div className="sparkline" aria-label="Last weeks average">
          {history.length === 0 ? (
            <span className="muted">History will appear after updates</span>
          ) : (
            <div className="sparkline__bars">
              {history
                .slice()
                .reverse()
                .map((point) => (
                  <div
                    key={point.week}
                    className="sparkline__bar"
                    style={{ height: `${Math.min(10, point.average) * 6}%` }}
                    title={`Week ${point.week}: ${point.average}`}
                  />
                ))}
            </div>
          )}
        </div>
      </section>

      <button type="button" className="gradient-btn full" onClick={() => navigate('/balance')}>
        Open balance wheel + AI insight
      </button>
    </main>
  )
}
