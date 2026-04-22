type SliderRowProps = {
  label: string
  value: number
  onChange: (value: number) => void
}

// Slider row for a single life area.
export default function SliderRow({ label, value, onChange }: SliderRowProps) {
  return (
    <label className="slider-row">
      <span className="slider-row__title">{label}</span>
      <div className="slider-row__controls">
        <input
          type="range"
          min={1}
          max={10}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <span className="slider-row__value">{value}</span>
      </div>
    </label>
  )
}
