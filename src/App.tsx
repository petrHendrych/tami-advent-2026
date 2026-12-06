import confetti from 'canvas-confetti'
import { CalendarDays, Sparkles } from 'lucide-react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { DoorCard } from './components/DoorCard'
import { RevealModal } from './components/RevealModal'
import { Snow } from './components/Snow'
import { GameModal } from './games/GameModal'
import { useGameResults } from './games/results'
import { TestPanel } from './components/TestPanel'
import { site } from './content'
import { isTestMode, isToday, isUnlocked, useNow, useOpenedDays, useTestDay } from './state'

type Active = { day: number; alreadyOpened: boolean }

function celebrate() {
  const colors = ['#d9b56c', '#f3ead6', '#8e2f3c', '#3f6b52']
  const burst = (x: number) =>
    confetti({ particleCount: 90, spread: 75, startVelocity: 45, origin: { x, y: 0.7 }, colors, disableForReducedMotion: true })
  burst(0.2)
  burst(0.8)
  setTimeout(() => burst(0.5), 300)
}

export default function App() {
  const { opened, markOpened, reset } = useOpenedDays()
  const [testDay, setTestDay] = useTestDay()
  const now = useNow(testDay)
  const [active, setActive] = useState<Active | null>(null)
  const [gameDay, setGameDay] = useState<number | null>(null)
  const games = useGameResults()
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number>(0)
  const [intro, setIntro] = useState(true)

  // The staggered entrance plays only once; cards re-mounted after closing appear in place.
  useEffect(() => {
    const id = window.setTimeout(() => setIntro(false), 1500)
    return () => window.clearTimeout(id)
  }, [])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const onOpen = useCallback(
    (day: number) => {
      setIntro(false)
      setActive({ day, alreadyOpened: opened.includes(day) })
    },
    [opened],
  )

  const onClose = useCallback(() => setActive(null), [])
  const onGameClose = useCallback(() => setGameDay(null), [])

  const onRevealed = useCallback(
    (day: number) => {
      markOpened(day)
      if (day === 24) setTimeout(celebrate, 250)
    },
    [markOpened],
  )

  return (
    <MotionConfig reducedMotion="user">
      <Snow />
      <div className="glow" aria-hidden />

      <header className="header">
        <span className="brand">
          <Sparkles size={18} strokeWidth={1.25} />
          {site.brand}
        </span>
      </header>

      <main className="main">
        <section className="hero">
          <p className="eyebrow">{site.eyebrow}</p>
          <h1 className="title">
            {site.titleLine1}
            <em>{site.titleLine2}</em>
          </h1>
          <p className="subtitle">
            {site.subtitle}
            <br />
            {site.subtitle2}
          </p>
          <span className="pill">
            <CalendarDays size={14} strokeWidth={1.5} />
            {site.datePill}
          </span>
        </section>

        <section className="calendar">
          <div className="calendar__bar">
            <span className="calendar__caption">{site.gridCaption}</span>
            <span className="calendar__progress">{site.progress(opened.length)}</span>
          </div>
          <div className="grid">
            {Array.from({ length: 24 }, (_, i) => i + 1).map((day) =>
              active?.day === day ? (
                <div key={day} className="door-placeholder" aria-hidden />
              ) : (
                <DoorCard
                  key={day}
                  day={day}
                  unlocked={isUnlocked(day, now)}
                  opened={opened.includes(day)}
                  today={isToday(day, now)}
                  intro={intro}
                  onOpen={onOpen}
                  onLocked={(d) => showToast(site.lockedToast(d))}
                />
              ),
            )}
          </div>
        </section>

        <footer className="footer">{site.footer}</footer>
      </main>

      <AnimatePresence>
        {active && (
          <RevealModal
            key={active.day}
            day={active.day}
            alreadyOpened={active.alreadyOpened}
            onRevealed={onRevealed}
            onClose={onClose}
            gameOpen={gameDay === active.day}
            gameResult={games.results[active.day]}
            onPlay={setGameDay}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {gameDay !== null && (
          <GameModal key={gameDay} day={gameDay} previous={games.results[gameDay]} onFinish={games.save} onClose={onGameClose} />
        )}
      </AnimatePresence>

      <div className={`toast${toast ? ' toast--visible' : ''}`} role="status">
        {toast}
      </div>

      {isTestMode && <TestPanel
          testDay={testDay}
          setTestDay={setTestDay}
          onReset={() => {
            reset()
            games.reset()
          }}
        />}
    </MotionConfig>
  )
}
