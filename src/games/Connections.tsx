import { LayoutGroup, motion, useAnimate } from 'motion/react'
import { useMemo, useState } from 'react'
import type { ConnectionsGame, GameProps } from './types'
import { seededRandom, shuffle } from './util'

const MAX_MISTAKES = 4

export const czPlural = (n: number, one: string, few: string, many: string) =>
  n === 1 ? one : n >= 2 && n <= 4 ? few : many

export function Connections({ game, day, onFinish }: GameProps<ConnectionsGame>) {
  const [order, setOrder] = useState(() =>
    shuffle(
      game.groups.flatMap((g) => g.items),
      seededRandom(day * 97),
    ),
  )
  const [selected, setSelected] = useState<string[]>([])
  const [solved, setSolved] = useState<number[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [message, setMessage] = useState('')
  const [tried, setTried] = useState<string[]>([])
  const [over, setOver] = useState(false)
  const [gridRef, animate] = useAnimate()

  const groupOf = useMemo(() => {
    const m = new Map<string, number>()
    game.groups.forEach((g, gi) => g.items.forEach((it) => m.set(it, gi)))
    return m
  }, [game.groups])

  const remaining = order.filter((it) => !solved.includes(groupOf.get(it)!))

  const flash = (msg: string) => {
    setMessage(msg)
    setTimeout(() => setMessage(''), 1800)
  }

  const toggle = (item: string) => {
    if (over) return
    setSelected((s) => (s.includes(item) ? s.filter((x) => x !== item) : s.length < 4 ? [...s, item] : s))
  }

  const submit = () => {
    if (selected.length !== 4 || over) return
    const key = [...selected].sort().join('|')
    if (tried.includes(key)) return flash('Tohle už jsi zkoušela')
    setTried((t) => [...t, key])

    const counts = new Map<number, number>()
    selected.forEach((it) => counts.set(groupOf.get(it)!, (counts.get(groupOf.get(it)!) ?? 0) + 1))
    const best = Math.max(...counts.values())

    if (best === 4) {
      const gi = groupOf.get(selected[0])!
      const next = [...solved, gi]
      setSolved(next)
      setSelected([])
      if (next.length === 4) {
        setOver(true)
        onFinish({
          won: true,
          detail: mistakes === 0 ? 'Bez jediné chyby!' : `${mistakes} ${czPlural(mistakes, 'chyba', 'chyby', 'chyb')}`,
        })
      }
      return
    }

    // Wrong: shake the selected tiles.
    const els = Array.from(gridRef.current?.querySelectorAll('.conn-tile--selected') ?? [])
    if (els.length) animate(els, { x: [0, -6, 6, -4, 4, 0] }, { duration: 0.4 })
    if (best === 3) flash('Jen jedna mimo!')
    const m = mistakes + 1
    setMistakes(m)
    if (m >= MAX_MISTAKES) {
      setOver(true)
      setSelected([])
      // Reveal the groups that were not found.
      setTimeout(() => setSolved((prev) => [...prev, ...[0, 1, 2, 3].filter((g) => !prev.includes(g))]), 600)
      onFinish({ won: false, detail: `Našla jsi ${solved.length} ze 4 skupin` })
    }
  }

  return (
    <div className="conn">
      <LayoutGroup>
        <div className="conn__grid" ref={gridRef}>
          {solved.map((gi) => (
            <motion.div
              layout
              key={`g${gi}`}
              className={`conn-group conn-group--${gi}`}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <strong>{game.groups[gi].name}</strong>
              <span>{game.groups[gi].items.join(', ')}</span>
            </motion.div>
          ))}
          {remaining.map((item) => (
            <motion.button
              layout
              key={item}
              type="button"
              className={`conn-tile ${selected.includes(item) ? 'conn-tile--selected' : ''} ${item.length > 11 ? 'conn-tile--long' : ''}`}
              onClick={() => toggle(item)}
              whileTap={{ scale: 0.94 }}
              transition={{ layout: { type: 'spring', stiffness: 400, damping: 34 } }}
            >
              {item}
            </motion.button>
          ))}
        </div>
      </LayoutGroup>

      <div className="conn__status">
        <span>Zbývající chyby:</span>
        {Array.from({ length: MAX_MISTAKES }, (_, i) => (
          <span key={i} className={`conn__dot ${i < MAX_MISTAKES - mistakes ? '' : 'conn__dot--used'}`} />
        ))}
      </div>

      <p className={`game-flash ${message ? 'game-flash--visible' : ''}`}>{message || ' '}</p>

      {!over && (
        <div className="game-actions">
          <button type="button" className="btn btn--ghost" onClick={() => setOrder((o) => shuffle(o))}>
            Zamíchat
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setSelected([])} disabled={!selected.length}>
            Zrušit výběr
          </button>
          <button type="button" className="btn" onClick={submit} disabled={selected.length !== 4}>
            Odeslat
          </button>
        </div>
      )}
    </div>
  )
}
