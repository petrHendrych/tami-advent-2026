import { Check, Lock } from 'lucide-react'
import { motion, useAnimate } from 'motion/react'
import { useState } from 'react'
import { site } from '../content'
import { flyTransition } from '../motion'
import { DayIcon, dayTone, pad } from '../design'

type Props = {
  day: number
  unlocked: boolean
  opened: boolean
  today: boolean
  onOpen: (day: number) => void
  onLocked: (day: number) => void
  /** Play the staggered entrance (only on first page load). */
  intro: boolean
}

/** The front of a door, shared by the grid card and the card flying to the centre. */
export function DoorFace({ day }: { day: number }) {
  return (
    <>
      <span className="door__frame" aria-hidden />
      <span className="door__icon" aria-hidden>
        <DayIcon day={day} />
      </span>
      <span className="door__num">{pad(day)}</span>
      <span className="door__month">{site.month}</span>
      <span className="door__knob" aria-hidden />
    </>
  )
}

export function DoorCard({ day, unlocked, opened, today, onOpen, onLocked, intro }: Props) {
  const [scope, animate] = useAnimate()
  const [flying, setFlying] = useState(false)

  const classes = [
    'door',
    `door--${dayTone(day)}`,
    unlocked ? 'door--unlocked' : 'door--locked',
    opened && 'door--opened',
    today && 'door--today',
    flying && 'door--flying',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <motion.button
      ref={scope}
      layoutId={`door-${day}`}
      type="button"
      className={classes}
      initial={intro ? { opacity: 0, y: 14 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: day * 0.025, ease: [0.22, 1, 0.36, 1], layout: flyTransition }}
      whileTap={{ scale: 0.96 }}
      onLayoutAnimationStart={() => setFlying(true)}
      onLayoutAnimationComplete={() => setFlying(false)}
      aria-label={`${site.date(day)}${unlocked ? (opened ? ', otevřeno' : '') : ', zamčeno'}`}
      onClick={() => {
        if (unlocked) {
          onOpen(day)
        } else {
          navigator.vibrate?.(60)
          animate(scope.current, { x: [0, -7, 7, -5, 5, -2, 0] }, { duration: 0.45 })
          onLocked(day)
        }
      }}
    >
      <DoorFace day={day} />
      {today && !opened && <span className="door__badge">{site.today}</span>}
      {(opened || !unlocked) && (
        <span className="door__status" aria-hidden>
          {opened ? <Check size={13} strokeWidth={2} /> : <Lock size={11} strokeWidth={1.75} />}
        </span>
      )}
    </motion.button>
  )
}
