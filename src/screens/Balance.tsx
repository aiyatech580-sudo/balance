import {
  Chart as ChartJS,
  Filler,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
  Legend,
} from 'chart.js'
import { Radar } from 'react-chartjs-2'
import SliderRow from '../components/SliderRow'
import { useScores } from '../hooks/useScores'
import { getBurnoutLevel, getBurnoutMessage, getExtremes, scoreLabels } from '../lib/scoreUtils'
import { getInsight } from '../services/ai'
import { useState } from 'react'

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend)

// Balance wheel with radar, sliders, AI insight, burnout.
export default function Balance() {
  const { scores, average, previousAverage, previousScores, isFirstTime, setScoreByIndex, refreshBaseline } = useScores()
  const delta = Number((average - previousAverage).toFixed(1))
  const extremes = getExtremes(scores, scoreLabels)
  const burnoutLevel = getBurnoutLevel(average)
  const burnoutCopy = getBurnoutMessage(burnoutLevel, extremes.weakest)

  // Weekly nudge: check if 7+ days since last save
  const lastSavedDate = localStorage.getItem('rebalance_last_saved_date')
  const daysSinceLastSave = lastSavedDate
    ? Math.floor((Date.now() - new Date(lastSavedDate).getTime()) / 86400000)
    : null
  const showNudge = daysSinceLastSave === null || daysSinceLastSave >= 7

  const safeParse = (key: string, fallback: unknown = null) => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : fallback
    } catch {
      return fallback
    }
  }

  const exportData = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      scores: Object.fromEntries(scoreLabels.map((label, i) => [label, scores[i]])),
      average,
      previousAverage,
      delta,
      burnoutLevel,
      history: safeParse('rebalance_history', []),
      mood: localStorage.getItem('rebalance_mood') || null,
      goals: safeParse('rebalance_goals', []),
      user: safeParse('rebalance_user', {}),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `balanceup-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const [insight, setInsight] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchInsight = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getInsight(scores, delta)
      setInsight(data)
    } catch (err) {
      console.error(err)
      setError('Could not load insight right now. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const datasets = [
    {
      label: 'This week',
      data: scores,
      backgroundColor: 'rgba(192, 132, 252, 0.25)',
      borderColor: '#C084FC',
      borderWidth: 2,
      pointBackgroundColor: '#FF6B9D',
      pointBorderColor: '#FF6B9D',
    },
  ]

  if (previousScores) {
    datasets.push({
      label: 'Last week',
      data: previousScores,
      backgroundColor: 'rgba(255, 107, 157, 0.10)',
      borderColor: '#FF6B9D',
      borderWidth: 1.5,
      borderDash: [4, 4],
      pointBackgroundColor: '#FF6B9D',
      pointBorderColor: '#FF6B9D',
      pointRadius: 3,
    } as (typeof datasets)[0])
  }

  const chartData = {
    labels: [...scoreLabels],
    datasets,
  }

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: !!previousScores } },
    scales: {
      r: {
        beginAtZero: true,
        min: 1,
        max: 10,
        ticks: { stepSize: 1, color: '#9B8AA3', backdropColor: 'transparent' },
        angleLines: { color: '#F1E8F5' },
        grid: { color: '#F1E8F5' },
        pointLabels: { color: '#6B4D79', font: { size: 11 } },
      },
    },
  }

  // intentionally no auto-fetch — user triggers insight to avoid API calls on every slider move

  return (
    <main className="screen app-screen">
      <section className="card top-card">
        <div className="balance-head">
          <div>
            <h2 className="title">Balance wheel</h2>
            <p className="muted">Rate your 8 life areas. Come back next week to track change.</p>
          </div>
          <button type="button" className="gradient-btn small" onClick={refreshBaseline}>
            Done for this week ✓
          </button>
        </div>

        {!isFirstTime && (
          <div className="average-row">
            <strong>{average}</strong>
            <span className={delta < 0 ? 'negative' : 'positive'}>
              {delta < 0 ? `↓ ${Math.abs(delta)}` : `↑ ${delta}`} vs previous week
            </span>
          </div>
        )}

        {previousScores === null
          ? <small className="muted">No previous week saved yet</small>
          : <small className="muted">Comparing to last week — pink = now, red dashed = last week</small>
        }

        {showNudge && (
          <div className="tip-box" style={{ marginTop: '8px', fontSize: '13px' }}>
            📅 Time to update your wheel! Rate each area to see your progress.
          </div>
        )}
      </section>

      <section className="card">
        <Radar data={chartData} options={chartOptions} />
      </section>

      <section className="card stack">
        {isFirstTime && (
          <div className="tip-box">
            👋 This is your first time here! Set each slider to reflect how you actually feel this week, then tap "Done for this week ✓".
          </div>
        )}
        <h3>Rate each area (1-10):</h3>
        {scoreLabels.map((label, index) => (
          <SliderRow
            key={label}
            label={label}
            value={scores[index]}
            onChange={(value) => setScoreByIndex(index, value)}
          />
        ))}
      </section>

      <section className="card stack compact">
        <p className="label">Burnout risk</p>
        <div className={`burnout-badge burnout-badge--${burnoutLevel.toLowerCase()}`}>{burnoutLevel}</div>
        <small className="muted">{burnoutCopy}</small>
      </section>

      {!isFirstTime && (
        <section className="card tip-box stack compact">
          <p className="label">AI insight</p>
          {loading && <span>Analysing your week...</span>}
          {error && !loading && <span>{error}</span>}
          {!loading && !error && <span>{insight || 'Rate your areas above, then tap to get your insight.'}</span>}
          <button
            type="button"
            className="gradient-btn small"
            onClick={() => void fetchInsight()}
            disabled={loading}
          >
            {loading ? 'Loading...' : insight ? 'Refresh insight' : 'Get AI insight'}
          </button>
        </section>
      )}

      <button type="button" className="ghost-btn" onClick={exportData} style={{ marginTop: '8px' }}>
        📥 Export my data (for sharing)
      </button>
    </main>
  )
}
