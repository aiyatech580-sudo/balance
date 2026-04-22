type MoodItem = {
  id: string
  emoji: string
  label: string
  tone: 'pink' | 'peach' | 'purple'
}

type MoodSelectorProps = {
  items: MoodItem[]
  selected: string
  onSelect: (id: string) => void
}

// Pick current mood/focus.
export default function MoodSelector({ items, selected, onSelect }: MoodSelectorProps) {
  return (
    <div className="mood-grid">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`mood-card mood-card--${item.tone} ${selected === item.id ? 'mood-card--selected' : 'mood-card--dim'}`}
          onClick={() => onSelect(item.id)}
        >
          <span className="mood-card__emoji">{item.emoji}</span>
          <span className="mood-card__label">{item.label}</span>
        </button>
      ))}
    </div>
  )
}
