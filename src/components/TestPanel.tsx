import { useState } from 'react'

type Props = {
  testDay: number | null
  setTestDay: (d: number | null) => void
  onReset: () => void
}

/** Small panel for trying the calendar out. Only rendered with ?test in the URL. */
export function TestPanel({ testDay, setTestDay, onReset }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div className={`test${open ? ' test--open' : ''}`}>
      {open && (
        <div className="test__body">
          <label>
            Dnešní datum
            <select
              value={testDay === null ? 'real' : String(testDay)}
              onChange={(e) => setTestDay(e.target.value === 'real' ? null : Number(e.target.value))}
            >
              <option value="real">Skutečné datum</option>
              <option value="0">30. 11. (vše zamčené)</option>
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}. 12.
                </option>
              ))}
              <option value="25">25. 12. (vše odemčené)</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              if (confirm('Zapomenout otevřená okénka a výsledky her?')) onReset()
            }}
          >
            Resetovat postup
          </button>
        </div>
      )}
      <button type="button" className="test__toggle" onClick={() => setOpen((o) => !o)}>
        {open ? 'Zavřít' : 'Test'}
      </button>
    </div>
  )
}
