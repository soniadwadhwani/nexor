// Pill-style tab buttons, shared by the requirements form and the calculators.
export default function Tabs({ items, value, onChange, label }) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {items.map(([id, text]) => (
        <button key={id} type="button" className={id === value ? 'is-active' : ''} aria-pressed={id === value} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}
