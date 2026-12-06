import { Delete } from 'lucide-react'
import { motion, useAnimate } from 'motion/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { schedule } from './schedule'
import type { GameProps, WordleGame } from './types'
import { letters } from './util'

type Mark = 'correct' | 'present' | 'absent'
const MAX = 6

const ACCENT_ROWS = [
  ['Ě', 'Š', 'Č', 'Ř', 'Ž', 'Ý', 'Á', 'Í', 'É'],
  ['Ú', 'Ů', 'Ó', 'Ď', 'Ť', 'Ň'],
]
const BASE_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
]
// Czech letters are offered only if some day's word uses them (decided for all days, so it gives nothing away).
const needsAccents = Object.values(schedule).some((g) => g.type === 'wordle' && /[^A-Z]/i.test(g.word))
const KEY_ROWS = needsAccents ? [...ACCENT_ROWS, ...BASE_ROWS] : BASE_ROWS
const ALL_KEYS = new Set(KEY_ROWS.flat())

function evaluate(guess: string[], answer: string[]): Mark[] {
  const marks: Mark[] = guess.map(() => 'absent')
  const left = new Map<string, number>()
  answer.forEach((ch, i) => {
    if (guess[i] === ch) marks[i] = 'correct'
    else left.set(ch, (left.get(ch) ?? 0) + 1)
  })
  guess.forEach((ch, i) => {
    if (marks[i] === 'correct') return
    const n = left.get(ch) ?? 0
    if (n > 0) {
      marks[i] = 'present'
      left.set(ch, n - 1)
    }
  })
  return marks
}

const rank: Record<Mark, number> = { absent: 0, present: 1, correct: 2 }

export function Wordle({ game, onFinish }: GameProps<WordleGame>) {
  const answer = useMemo(() => letters(game.word), [game.word])
  const len = answer.length
  const [guesses, setGuesses] = useState<string[][]>([])
  const [current, setCurrent] = useState<string[]>([])
  const [done, setDone] = useState(false)
  const [rowsRef, animate] = useAnimate()

  const marks = useMemo(() => guesses.map((g) => evaluate(g, answer)), [guesses, answer])

  const keyMarks = useMemo(() => {
    const m = new Map<string, Mark>()
    guesses.forEach((g, gi) =>
      g.forEach((ch, i) => {
        const mk = marks[gi][i]
        const prev = m.get(ch)
        if (!prev || rank[mk] > rank[prev]) m.set(ch, mk)
      }),
    )
    return m
  }, [guesses, marks])

  const press = useCallback(
    (key: string) => {
      if (done) return
      if (key === 'BACK') return setCurrent((c) => c.slice(0, -1))
      if (key === 'ENTER') {
        if (current.length < len) {
          const row = rowsRef.current?.children[guesses.length]
          if (row) animate(row, { x: [0, -8, 8, -6, 6, 0] }, { duration: 0.4 })
          return
        }
        const next = [...guesses, current]
        setGuesses(next)
        setCurrent([])
        const won = current.join('') === answer.join('')
        if (won || next.length === MAX) {
          setDone(true)
          setTimeout(
            () => onFinish({ won, detail: won ? `Solved in ${next.length}/6` : `The word was ${game.word.toUpperCase()}` }),
            len * 120 + 500,
          )
        }
        return
      }
      setCurrent((c) => (c.length < len ? [...c, key] : c))
    },
    [done, current, len, guesses, answer, onFinish, game.word, animate, rowsRef],
  )

  // Physical keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Enter') press('ENTER')
      else if (e.key === 'Backspace') press('BACK')
      else {
        const k = e.key.toUpperCase()
        if (k.length === 1 && (ALL_KEYS.has(k) || /\p{L}/u.test(k))) press(k)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press])

  return (
    <div className="wordle" style={{ '--len': len } as React.CSSProperties}>
      <div className="wordle__rows" ref={rowsRef}>
        {Array.from({ length: MAX }, (_, r) => {
          const submitted = r < guesses.length
          const row = submitted ? guesses[r] : r === guesses.length ? current : []
          return (
            <div className="wordle__row" key={r}>
              {Array.from({ length: len }, (_, i) => {
                const ch = row[i] ?? ''
                const mark = submitted ? marks[r][i] : undefined
                return (
                  <motion.span
                    key={`${r}-${i}-${submitted}`}
                    className={`tile ${ch ? 'tile--filled' : ''} ${mark ? `tile--${mark}` : ''}`}
                    initial={submitted ? { rotateX: -90 } : ch ? { scale: 1.12 } : false}
                    animate={submitted ? { rotateX: 0 } : { scale: 1 }}
                    transition={submitted ? { delay: i * 0.12, duration: 0.3 } : { duration: 0.1 }}
                  >
                    {ch}
                  </motion.span>
                )
              })}
            </div>
          )
        })}
      </div>

      <div className="keyboard">
        {KEY_ROWS.map((row, ri) => (
          <div className={`keyboard__row ${row === ACCENT_ROWS[0] || row === ACCENT_ROWS[1] ? 'keyboard__row--accents' : ''}`} key={ri}>
            {row.map((k) => (
              <button
                key={k}
                type="button"
                className={`key ${k.length > 1 ? 'key--wide' : ''} ${keyMarks.get(k) ? `key--${keyMarks.get(k)}` : ''}`}
                onClick={() => press(k)}
                aria-label={k === 'BACK' ? 'Delete' : k === 'ENTER' ? 'Enter' : k}
              >
                {k === 'BACK' ? <Delete size={18} /> : k === 'ENTER' ? 'Enter' : k}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
