import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { useState } from 'react'
import type { GameProps, PinpointGame } from './types'
import { normalize } from './util'

export function Pinpoint({ game, onFinish }: GameProps<PinpointGame>) {
  const [shown, setShown] = useState(1)
  const [guess, setGuess] = useState('')
  const [wrong, setWrong] = useState<string[]>([])
  const [state, setState] = useState<'playing' | 'won' | 'lost'>('playing')
  const [formRef, animate] = useAnimate()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const g = normalize(guess)
    if (!g || state !== 'playing') return
    const ok = game.accept.some((a) => (game.exact ? g === normalize(a) : g.includes(normalize(a)))) || g === normalize(game.answer)
    if (ok) {
      setState('won')
      setShown(5)
      onFinish({ won: true, detail: `Solved after ${shown} clue${shown > 1 ? 's' : ''}` })
      return
    }
    animate(formRef.current, { x: [0, -8, 8, -5, 5, 0] }, { duration: 0.4 })
    setWrong((w) => [...w, guess.trim()])
    setGuess('')
    if (shown === 5) {
      setState('lost')
      onFinish({ won: false, detail: `Answer: ${game.answer}` })
    } else {
      setShown((s) => s + 1)
    }
  }

  return (
    <div className="pinpoint">
      <ol className="pinpoint__clues">
        {game.clues.map((clue, i) => (
          <li key={i} className={i < shown ? 'is-shown' : ''}>
            <AnimatePresence mode="wait" initial={false}>
              {i < shown ? (
                <motion.span key="clue" initial={{ rotateX: -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }}>
                  {clue}
                </motion.span>
              ) : (
                <motion.span key="hidden" className="pinpoint__hidden" exit={{ rotateX: 90, opacity: 0 }}>
                  Clue {i + 1}
                </motion.span>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ol>

      {state === 'playing' ? (
        <form className="answer-form" onSubmit={submit} ref={formRef}>
          <input
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="What do they have in common?"
            autoComplete="off"
            enterKeyHint="send"
          />
          <button type="submit" className="btn" disabled={!guess.trim()}>
            Guess
          </button>
        </form>
      ) : (
        <motion.p className="pinpoint__answer" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          {game.answer}
        </motion.p>
      )}

      {wrong.length > 0 && (
        <ul className="wrong-list">
          {wrong.map((w, i) => (
            <li key={i}>✕ {w}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
