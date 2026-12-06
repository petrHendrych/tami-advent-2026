import { Check, Gamepad2, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { site } from '../content'
import { DayIcon, dayTone } from '../design'
import { gameInfo } from '../games/schedule'
import { vault } from '../vault'
import type { GameResult } from '../games/types'
import { flyTransition } from '../motion'
import { DoorFace } from './DoorCard'
import { ScratchLayer } from './ScratchLayer'

type Props = {
  day: number
  alreadyOpened: boolean
  onRevealed: (day: number) => void
  onClose: () => void
  gameOpen: boolean
  gameResult?: GameResult
  onPlay: (day: number) => void
}

export function RevealModal({ day, alreadyOpened, onRevealed, onClose, gameOpen, gameResult, onPlay }: Props) {
  const [ready, setReady] = useState(false)
  const [revealed, setRevealed] = useState(alreadyOpened)
  const content = vault.days[day - 1]
  const game = vault.schedule[day]
  // After the game sheet closes, the button background flies back dark and turns gold again.
  const returning = useRef(false)
  if (gameOpen) returning.current = true

  // Escape to close, lock page scroll while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !gameOpen && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose, gameOpen])

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={site.date(day)}>
      <motion.div
        className="modal__backdrop"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.25 } }}
        transition={{ duration: 0.4 }}
      />

      <motion.button
        type="button"
        className="modal__close"
        onClick={onClose}
        aria-label={site.close}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
        transition={{ delay: 0.25 }}
      >
        <X size={22} strokeWidth={1.5} />
      </motion.button>

      <div className="modal__stage">
        <motion.div
          layoutId={`door-${day}`}
          className={`reveal door--${dayTone(day)}`}
          transition={flyTransition}
          onLayoutAnimationComplete={() => setReady(true)}
        >
          <div className={`reveal__content${revealed ? ' reveal__content--shown' : ''}`}>
            <span className="reveal__icon">
              <DayIcon day={day} size={30} />
            </span>
            <span className="reveal__date">
              {site.date(day)}
            </span>
            <h2 className="reveal__title">{content.title}</h2>
            <p className="reveal__text">{content.text}</p>
            {game && revealed && (
              <motion.div
                className="play-btn"
                initial={alreadyOpened ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                {!gameOpen && (
                  <motion.span
                    layoutId={`game-${day}`}
                    className="play-btn__bg"
                    transition={flyTransition}
                    initial={returning.current ? { backgroundColor: '#102219' } : false}
                    animate={{ backgroundColor: '#d9b56c' }}
                    style={{ borderRadius: 22 }}
                  />
                )}
                <button type="button" onClick={() => onPlay(day)}>
                  {gameResult ? <Check size={18} /> : <Gamepad2 size={18} />}
                  {gameResult ? `${gameInfo[game.type].name} – done` : `Play: ${gameInfo[game.type].name}`}
                </button>
              </motion.div>
            )}
          </div>

          {!alreadyOpened && (
            <ScratchLayer
              day={day}
              enabled={ready}
              onRevealed={() => {
                setRevealed(true)
                onRevealed(day)
              }}
            />
          )}

          {/* Copy of the grid door: covers the card while it flies, then fades away. */}
          <motion.div
            className={`reveal__face door door--${dayTone(day)}`}
            aria-hidden
            initial={{ opacity: 1 }}
            animate={{ opacity: 0, transition: { duration: 0.35, delay: 0.22 } }}
            exit={{ opacity: 1, transition: { duration: 0.2 } }}
          >
            <DoorFace day={day} />
          </motion.div>
        </motion.div>

        <motion.p
          className="modal__hint"
          initial={{ opacity: 0, y: 8 }}
          animate={ready && !revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          exit={{ opacity: 0 }}
        >
          {site.scratchHint}
        </motion.p>
      </div>
    </div>
  )
}
