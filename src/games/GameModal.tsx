import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { site } from '../content'
import { flyTransition } from '../motion'
import { Connections } from './Connections'
import { PhotoReveal } from './PhotoReveal'
import { Pinpoint } from './Pinpoint'
import { vault } from '../vault'
import { gameInfo } from './schedule'
import { Songless } from './Songless'
import { Strands } from './Strands'
import { SecretWord } from './SecretWord'
import { Timeline } from './Timeline'
import type { Game, GameResult } from './types'
import { Wordle } from './Wordle'
import './games.css'

type Props = {
  day: number
  previous?: GameResult
  onFinish: (day: number, result: GameResult) => void
  onClose: () => void
}

function GameBody({ game, day, onFinish }: { game: Game; day: number; onFinish: (r: GameResult) => void }) {
  switch (game.type) {
    case 'wordle':
      return <Wordle game={game} day={day} onFinish={onFinish} />
    case 'connections':
      return <Connections game={game} day={day} onFinish={onFinish} />
    case 'strands':
      return <Strands game={game} day={day} onFinish={onFinish} />
    case 'pinpoint':
      return <Pinpoint game={game} day={day} onFinish={onFinish} />
    case 'songless':
      return <Songless game={game} day={day} onFinish={onFinish} />
    case 'photo':
      return <PhotoReveal game={game} day={day} onFinish={onFinish} />
    case 'timeline':
      return <Timeline game={game} day={day} onFinish={onFinish} />
    case 'secret':
      return <SecretWord game={game} day={day} onFinish={onFinish} />
  }
}

/** Full-screen sheet that grows out of the revealed card. */
export function GameModal({ day, previous, onFinish, onClose }: Props) {
  const game = vault.schedule[day]
  const info = gameInfo[game.type]
  const [round, setRound] = useState(0)
  const [finished, setFinished] = useState<GameResult | undefined>(previous)
  // A game finished on an earlier visit only shows its result until "play again".
  const [playing, setPlaying] = useState(!previous)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="game-modal" role="dialog" aria-modal="true" aria-label={info.name}>
      <motion.div
        layoutId={`game-${day}`}
        className="game-modal__bg"
        transition={flyTransition}
        initial={{ backgroundColor: '#d9b56c', borderRadius: 22 }}
        animate={{ backgroundColor: '#102219', borderRadius: 0 }}
        exit={{ backgroundColor: '#102219', borderRadius: 0 }}
      />

      <motion.div
        className="game-modal__inner"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0, transition: { delay: 0.18, duration: 0.3 } }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
      >
        <header className="game-header">
          <div>
            <p className="game-header__eyebrow">
              {site.date(day)}
            </p>
            <h2 className="game-header__title">{info.name}</h2>
          </div>
          <button type="button" className="game-header__close" onClick={onClose} aria-label={site.close}>
            <X size={22} strokeWidth={1.5} />
          </button>
        </header>

        <div className="game-scroll">
          <p className="game-how">{info.how}</p>

          {playing && (
            <GameBody
              key={round}
              game={game}
              day={day}
              onFinish={(result) => {
                setFinished(result)
                onFinish(day, result)
              }}
            />
          )}

          <AnimatePresence>
            {finished && (
              <motion.div
                key={round}
                ref={(el) => {
                  if (el && playing) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 350)
                }}
                className={`game-result ${finished.won ? 'game-result--won' : ''}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { delay: playing ? 0.3 : 0 } }}
                exit={{ opacity: 0 }}
              >
                <strong>{finished.won ? 'Done! ✦' : 'Not this time'}</strong>
                <span>{finished.detail}</span>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => {
                    setFinished(undefined)
                    setPlaying(true)
                    setRound((r) => r + 1)
                  }}
                >
                  Play again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
