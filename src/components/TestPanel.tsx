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
            Pretend today is
            <select
              value={testDay === null ? 'real' : String(testDay)}
              onChange={(e) => setTestDay(e.target.value === 'real' ? null : Number(e.target.value))}
            >
              <option value="real">Real date</option>
              <option value="0">Nov 30 (all locked)</option>
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  Dec {i + 1}
                </option>
              ))}
              <option value="25">Dec 25 (all unlocked)</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              if (confirm('Forget opened doors and game results?')) onReset()
            }}
          >
            Reset progress
          </button>
        </div>
      )}
      <button type="button" className="test__toggle" onClick={() => setOpen((o) => !o)}>
        {open ? 'Close' : 'Test'}
      </button>
    </div>
  )
}
