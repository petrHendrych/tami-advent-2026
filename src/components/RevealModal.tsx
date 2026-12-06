import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { days, site } from '../content'
import { DayIcon, dayTone } from '../design'
import { flyTransition } from '../motion'
import { DoorFace } from './DoorCard'
import { ScratchLayer } from './ScratchLayer'

type Props = {
  day: number
  alreadyOpened: boolean
  onRevealed: (day: number) => void
  onClose: () => void
}

export function RevealModal({ day, alreadyOpened, onRevealed, onClose }: Props) {
  const [ready, setReady] = useState(false)
  const [revealed, setRevealed] = useState(alreadyOpened)
  const content = days[day - 1]

  // Escape to close, lock page scroll while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={`${site.month} ${day}`}>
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
              {site.month} {day}
            </span>
            <h2 className="reveal__title">{content.title}</h2>
            <p className="reveal__text">{content.text}</p>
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
