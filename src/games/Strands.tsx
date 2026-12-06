import { motion } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import type { GameProps, StrandsGame } from './types'
import { letters, seededRandom, shuffle } from './util'

const COLS = 6
const FILLER = 'AABCDEEEFGHIIKLMNOOPRSSTTUWY'

type Grid = { rows: number; cells: string[]; paths: Record<string, number[]> }

const neighbours = (i: number, rows: number) => {
  const r = Math.floor(i / COLS)
  const c = i % COLS
  const out: number[] = []
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue
      const nr = r + dr
      const nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < COLS) out.push(nr * COLS + nc)
    }
  return out
}

const adjacent = (a: number, b: number) =>
  Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS)) <= 1 && Math.abs((a % COLS) - (b % COLS)) <= 1 && a !== b

/** Hides every word as a path of touching cells, then fills the gaps with random letters. */
function buildGrid(words: string[], seed: number): Grid {
  const total = words.reduce((n, w) => n + letters(w).length, 0)
  let rows = Math.max(6, Math.ceil((total * 1.15) / COLS))
  const rand = seededRandom(seed)
  const sorted = [...words].sort((a, b) => letters(b).length - letters(a).length)

  for (;;) {
    for (let attempt = 0; attempt < 400; attempt++) {
      const cells: string[] = Array(rows * COLS).fill('')
      const paths: Record<string, number[]> = {}
      let ok = true

      for (const word of sorted) {
        const chars = letters(word)
        const dfs = (path: number[]): number[] | null => {
          if (path.length === chars.length) return path
          const options = shuffle(neighbours(path[path.length - 1], rows), rand).filter((n) => !cells[n] && !path.includes(n))
          for (const n of options) {
            const res = dfs([...path, n])
            if (res) return res
          }
          return null
        }
        let placed: number[] | null = null
        for (const start of shuffle(
          cells.map((_, i) => i).filter((i) => !cells[i]),
          rand,
        ).slice(0, 12)) {
          placed = dfs([start])
          if (placed) break
        }
        if (!placed) {
          ok = false
          break
        }
        placed.forEach((cell, i) => (cells[cell] = chars[i]))
        paths[word] = placed
      }

      if (ok) {
        for (let i = 0; i < cells.length; i++) if (!cells[i]) cells[i] = FILLER[Math.floor(rand() * FILLER.length)]
        return { rows, cells, paths }
      }
    }
    rows++
  }
}

export function Strands({ game, day, onFinish }: GameProps<StrandsGame>) {
  const words = useMemo(() => game.words.map((w) => w.toUpperCase()), [game.words])
  const spangram = game.spangram?.toUpperCase()
  const grid = useMemo(() => buildGrid(words, day * 7919), [words, day])
  const [found, setFound] = useState<Record<string, number[]>>({})
  const [selection, setSelectionState] = useState<number[]>([])
  // Refs mirror the state so pointer events always see the latest values, even between renders.
  const selRef = useRef<number[]>([])
  const foundRef = useRef<Record<string, number[]>>({})
  const setSelection = (next: number[]) => {
    selRef.current = next
    setSelectionState(next)
  }
  const [message, setMessage] = useState('')
  const [hinted, setHinted] = useState<string | null>(null)
  const [hints, setHints] = useState(0)
  const dragging = useRef(false)
  const moved = useRef(false)
  const gridRef = useRef<HTMLDivElement>(null)

  const used = useMemo(() => new Set(Object.values(found).flat()), [found])
  const done = Object.keys(found).length === words.length

  const flash = (msg: string) => {
    setMessage(msg)
    setTimeout(() => setMessage(''), 1600)
  }

  const cellAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y) as HTMLElement | null
    const idx = el?.closest<HTMLElement>('[data-cell]')?.dataset.cell
    return idx === undefined ? null : Number(idx)
  }

  const extend = (cell: number) => {
    if (used.has(cell)) return
    const sel = selRef.current
    if (!sel.length) setSelection([cell])
    else if (sel[sel.length - 2] === cell) setSelection(sel.slice(0, -1)) // slide back = undo
    else if (!sel.includes(cell) && adjacent(sel[sel.length - 1], cell)) setSelection([...sel, cell])
  }

  const submit = (sel: number[]) => {
    setSelection([])
    if (sel.length < 3) return
    const word = sel.map((i) => grid.cells[i]).join('')
    const found = foundRef.current
    if (found[word]) return flash('Already found')
    if (words.includes(word)) {
      // Always light up the word where it was hidden, so a lookalike path elsewhere
      // can never use up letters that another word needs.
      const next = { ...found, [word]: grid.paths[word] ?? sel }
      foundRef.current = next
      setFound(next)
      if (hinted === word) setHinted(null)
      navigator.vibrate?.(30)
      if (Object.keys(next).length === words.length) {
        onFinish({ won: true, detail: hints ? `${hints} hint${hints > 1 ? 's' : ''} used` : 'No hints!' })
      }
    } else {
      flash('Not a theme word')
    }
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (done) return
    const cell = cellAt(e.clientX, e.clientY)
    if (cell === null || used.has(cell)) return
    dragging.current = true
    moved.current = false
    gridRef.current?.setPointerCapture(e.pointerId)

    // Tap mode: tapping the last letter again submits, a non-touching letter starts over.
    const selection = selRef.current
    if (selection.length && selection[selection.length - 1] === cell) {
      dragging.current = false
      submit(selection)
      return
    }
    if (selection.length && adjacent(selection[selection.length - 1], cell) && !selection.includes(cell)) {
      setSelection([...selection, cell])
    } else {
      setSelection([cell])
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return
    const cell = cellAt(e.clientX, e.clientY)
    if (cell === null) return
    if (cell !== selRef.current[selRef.current.length - 1]) moved.current = true
    extend(cell)
  }

  const onPointerUp = () => {
    if (!dragging.current) return
    dragging.current = false
    if (moved.current) submit(selRef.current)
  }

  const hint = () => {
    const missing = words.filter((w) => !found[w])
    if (!missing.length) return
    setHinted(missing[0])
    setHints((h) => h + 1)
  }

  const center = (i: number) => [(i % COLS) + 0.5, Math.floor(i / COLS) + 0.5]
  const line = (cells: number[]) => cells.map((i) => center(i).join(',')).join(' ')

  return (
    <div className="strands">
      <div className="strands__theme">
        <span>Theme</span>
        <strong>{game.theme}</strong>
      </div>

      <p className="strands__current">{selection.map((i) => grid.cells[i]).join('') || ' '}</p>

      <div
        ref={gridRef}
        className="strands__grid"
        style={{
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          // Fit the whole grid on screen: dragging over it can't scroll the page.
          width: `min(100%, 360px, calc((100dvh - 330px) * ${COLS / grid.rows}))`,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <svg className="strands__lines" viewBox={`0 0 ${COLS} ${grid.rows}`} preserveAspectRatio="none" aria-hidden>
          {Object.entries(found).map(([w, cells]) => (
            <polyline key={w} points={line(cells)} className={w === spangram ? 'is-span' : 'is-found'} />
          ))}
          {selection.length > 1 && <polyline points={line(selection)} className="is-selecting" />}
        </svg>
        {grid.cells.map((ch, i) => {
          const foundWord = Object.entries(found).find(([, cells]) => cells.includes(i))?.[0]
          const cls = [
            'strands__cell',
            selection.includes(i) && 'is-selected',
            foundWord && (foundWord === spangram ? 'is-span' : 'is-found'),
            hinted && grid.paths[hinted]?.includes(i) && !foundWord && 'is-hint',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <motion.span key={i} data-cell={i} className={cls} animate={foundWord ? { scale: [1, 1.18, 1] } : undefined}>
              {ch}
            </motion.span>
          )
        })}
      </div>

      <p className={`game-flash ${message ? 'game-flash--visible' : ''}`}>{message || ' '}</p>

      <div className="strands__footer">
        <span>
          Found <strong>{Object.keys(found).length}</strong> of {words.length}
        </span>
        {!done && (
          <button type="button" className="btn btn--ghost" onClick={hint} disabled={!!hinted}>
            Hint
          </button>
        )}
      </div>
    </div>
  )
}
