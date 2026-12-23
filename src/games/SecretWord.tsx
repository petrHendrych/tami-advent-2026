import { motion } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import type { GameProps, SecretWordGame } from './types'
import { letters, normalize } from './util'

/** Answer every row; the highlighted column spells the secret word. */
export function SecretWord({ game, onFinish }: GameProps<SecretWordGame>) {
  const rows = useMemo(() => game.rows.map((r) => ({ ...r, chars: letters(r.answer) })), [game.rows])
  // Align rows so the secret letters form one column.
  const left = Math.max(...rows.map((r) => r.secretIndex))
  const width = Math.max(...rows.map((r) => left - r.secretIndex + r.chars.length))
  const [values, setValues] = useState<string[]>(() => rows.map(() => ''))
  const [active, setActive] = useState(0)
  const [done, setDone] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const solved = rows.map((r, i) => normalize(values[i]) === normalize(r.answer))
  const secret = rows.map((r) => r.chars[r.secretIndex]).join('')

  const change = (text: string) => {
    if (done) return
    const row = rows[active]
    const clean = Array.from(text.toUpperCase().replace(/[^\p{L}]/gu, ''))
      .slice(0, row.chars.length)
      .join('')
    const next = values.map((v, i) => (i === active ? clean : v))
    setValues(next)
    if (normalize(clean) === normalize(row.answer)) {
      navigator.vibrate?.(30)
      const nextUnsolved = rows.findIndex((r, i) => normalize(next[i]) !== normalize(r.answer))
      if (nextUnsolved === -1) {
        setDone(true)
        inputRef.current?.blur()
        onFinish({ won: true, detail: 'Secret word revealed' })
      } else {
        setTimeout(() => setActive(nextUnsolved), 250)
      }
    }
  }

  return (
    <div className="secret">
      <div className="secret__grid" style={{ gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))` }} onClick={() => inputRef.current?.focus()}>
        {rows.map((r, ri) =>
          Array.from({ length: width }, (_, ci) => {
            const li = ci - (left - r.secretIndex)
            if (li < 0 || li >= r.chars.length) return <span key={`${ri}-${ci}`} />
            const ch = Array.from(values[ri])[li] ?? ''
            return (
              <span
                key={`${ri}-${ci}`}
                className={[
                  'secret__cell',
                  li === r.secretIndex && 'is-secret',
                  ri === active && !done && 'is-active',
                  solved[ri] && 'is-solved',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => setActive(ri)}
              >
                {solved[ri] ? r.chars[li] : ch}
              </span>
            )
          }),
        )}
      </div>

      {!done && (
        <div className="secret__clue">
          <span>
            {active + 1}. ({rows[active].chars.length} letters)
          </span>
          <strong>{rows[active].clue}</strong>
          <input
            ref={inputRef}
            value={values[active]}
            onChange={(e) => change(e.target.value)}
            placeholder="Type the answer"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="next"
          />
          <ol className="secret__list">
            {rows.map((r, i) => (
              <li key={i} className={`${i === active ? 'is-active' : ''} ${solved[i] ? 'is-solved' : ''}`}>
                <button type="button" onClick={() => setActive(i)}>
                  {i + 1}. {r.clue}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}

      {done && (
        <motion.div className="secret__done" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <span>Secret word</span>
          <strong>{game.secretText ?? secret}</strong>
          <p>{game.message}</p>
        </motion.div>
      )}
    </div>
  )
}
