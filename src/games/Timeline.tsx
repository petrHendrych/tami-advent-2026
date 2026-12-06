import { GripVertical } from 'lucide-react'
import { Reorder, useDragControls } from 'motion/react'
import { useState } from 'react'
import type { GameProps, TimelineGame } from './types'
import { seededRandom, shuffle } from './util'

type Event = TimelineGame['events'][number]

function Item({ event, status, locked }: { event: Event; status?: 'right' | 'wrong'; locked: boolean }) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={event}
      dragListener={false}
      dragControls={controls}
      className={`timeline__item ${status ? `timeline__item--${status}` : ''}`}
      whileDrag={{ scale: 1.03, boxShadow: '0 16px 30px -10px rgba(0,0,0,0.6)' }}
    >
      <span className="timeline__text">{event.text}</span>
      {locked ? (
        <span className="timeline__date">{event.date}</span>
      ) : (
        <span className="timeline__grip" onPointerDown={(e) => controls.start(e)} aria-label="Přetáhnout">
          <GripVertical size={20} />
        </span>
      )}
    </Reorder.Item>
  )
}

export function Timeline({ game, day, onFinish }: GameProps<TimelineGame>) {
  const [items, setItems] = useState<Event[]>(() => {
    const rand = seededRandom(day * 53)
    let s = shuffle(game.events, rand)
    while (s.every((e, i) => e === game.events[i])) s = shuffle(game.events, rand)
    return s
  })
  const [checked, setChecked] = useState<boolean[] | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [done, setDone] = useState(false)

  const check = () => {
    const result = items.map((e, i) => e === game.events[i])
    const n = attempts + 1
    setAttempts(n)
    setChecked(result)
    if (result.every(Boolean)) {
      setDone(true)
      onFinish({ won: true, detail: n === 1 ? 'Hned napoprvé!' : `Seřazeno na ${n}. pokus` })
    }
  }

  return (
    <div className="timeline">
      <p className="timeline__prompt">{game.prompt}</p>
      <p className="timeline__edge">↑ Nejdříve</p>
      <Reorder.Group
        axis="y"
        values={items}
        onReorder={(next) => {
          setItems(next)
          setChecked(null)
        }}
        className="timeline__list"
      >
        {items.map((e, i) => (
          <Item key={e.text} event={e} locked={done} status={checked ? (checked[i] ? 'right' : 'wrong') : undefined} />
        ))}
      </Reorder.Group>
      <p className="timeline__edge">↓ Nejpozději</p>

      {!done && (
        <div className="game-actions">
          <button type="button" className="btn" onClick={check}>
            Zkontrolovat
          </button>
        </div>
      )}
      {checked && !done && (
        <p className="game-flash game-flash--visible">
          Správně je {checked.filter(Boolean).length} z {items.length}. Zkus to přeházet.
        </p>
      )}
    </div>
  )
}
