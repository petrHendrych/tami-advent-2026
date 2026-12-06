import { motion } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import type { GameProps, StrandsGame } from './types'

/** Words that fill the hint meter once. */
const WORDS_PER_HINT = 3
/** Shortest word that counts. */
const MIN_LENGTH = 4

type Hint = { word: string; spelled: boolean }

export function Strands({ game, onFinish }: GameProps<StrandsGame>) {
  // The board is built when the content is sealed (scripts/strands.mjs).
  const board = game.board!
  const { cols, rows, cells, paths } = board
  const words = useMemo(() => Object.keys(paths), [paths])
  const spangram = game.spangram?.toUpperCase()
  const extraWords = useMemo(() => new Set(game.extraWords ?? []), [game.extraWords])

  const adjacent = (a: number, b: number) =>
    a !== b && Math.abs(Math.floor(a / cols) - Math.floor(b / cols)) <= 1 && Math.abs((a % cols) - (b % cols)) <= 1

  const [found, setFound] = useState<Record<string, number[]>>({})
  const [extras, setExtras] = useState<string[]>([])
  const [hint, setHint] = useState<Hint | null>(null)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [selection, setSelectionState] = useState<number[]>([])
  const [message, setMessage] = useState('')
  // Refs mirror the state so pointer events always see the latest values, even between renders.
  const selRef = useRef<number[]>([])
  const foundRef = useRef<Record<string, number[]>>({})
  const extrasRef = useRef<string[]>([])
  const setSelection = (next: number[]) => {
    selRef.current = next
    setSelectionState(next)
  }
  const dragging = useRef(false)
  const moved = useRef(false)
  const gridRef = useRef<HTMLDivElement>(null)
  const flashTimer = useRef(0)

  const used = useMemo(() => new Set(Object.values(found).flat()), [found])
  const done = Object.keys(found).length === words.length

  // Hint meter: every WORDS_PER_HINT non-theme words earn one hint.
  const credits = Math.floor(extras.length / WORDS_PER_HINT) - hintsUsed
  const progress = credits > 0 ? WORDS_PER_HINT : extras.length % WORDS_PER_HINT
  // A word already spelled out is the strongest hint – nothing more to give until it's found.
  const canHint = credits > 0 && !(hint?.spelled && !found[hint.word])

  const flash = (msg: string) => {
    setMessage(msg)
    window.clearTimeout(flashTimer.current)
    flashTimer.current = window.setTimeout(() => setMessage(''), 1600)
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
    if (sel.length < 2) return
    const word = sel.map((i) => cells[i]).join('')
    const foundNow = foundRef.current

    if (words.includes(word)) {
      if (foundNow[word]) return flash('Already found')
      // Always light up the word where it was hidden, so a lookalike path elsewhere
      // can never use up letters that another word needs.
      const next = { ...foundNow, [word]: paths[word] }
      foundRef.current = next
      setFound(next)
      if (hint?.word === word) setHint(null)
      navigator.vibrate?.(30)
      if (word === spangram) flash('SPANGRAM!')
      if (Object.keys(next).length === words.length) {
        onFinish({ won: true, detail: hintsUsed ? `${hintsUsed} hint${hintsUsed > 1 ? 's' : ''} used` : 'No hints!' })
      }
      return
    }

    if (word.length < MIN_LENGTH) return flash('Too short')
    if (!extraWords.has(word)) return flash('Not in word list')
    if (extrasRef.current.includes(word)) return flash('Already found')
    const next = [...extrasRef.current, word]
    extrasRef.current = next
    setExtras(next)
    flash(next.length % WORDS_PER_HINT === 0 ? 'Hint ready!' : `${word} · ${next.length % WORDS_PER_HINT}/${WORDS_PER_HINT} towards a hint`)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (done) return
    const cell = cellAt(e.clientX, e.clientY)
    if (cell === null || used.has(cell)) return
    dragging.current = true
    moved.current = false
    gridRef.current?.setPointerCapture(e.pointerId)

    // Tap mode: tapping the last letter again submits, a non-touching letter starts over.
    const sel = selRef.current
    if (sel.length && sel[sel.length - 1] === cell) {
      dragging.current = false
      submit(sel)
      return
    }
    if (sel.length && adjacent(sel[sel.length - 1], cell) && !sel.includes(cell)) setSelection([...sel, cell])
    else setSelection([cell])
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

  // First hint outlines a word's letters; a second hint on the same word spells it out in order.
  const takeHint = () => {
    if (!canHint) return
    setHintsUsed((h) => h + 1)
    if (hint && !found[hint.word]) {
      setHint({ word: hint.word, spelled: true })
      return
    }
    const missing = words.filter((w) => !found[w])
    const next = missing.find((w) => w !== spangram) ?? missing[0]
    if (next) setHint({ word: next, spelled: false })
  }

  const hintPath = hint && !found[hint.word] ? paths[hint.word] : null
  const center = (i: number) => [(i % cols) + 0.5, Math.floor(i / cols) + 0.5]
  const line = (path: number[]) => path.map((i) => center(i).join(',')).join(' ')
  const step = 0.28 // seconds between letters of a spelled-out hint

  return (
    <div className="strands">
      <div className="strands__theme">
        <span>Theme</span>
        <strong>{game.theme}</strong>
      </div>

      <p className="strands__current">{selection.map((i) => cells[i]).join('') || ' '}</p>

      <div
        ref={gridRef}
        className="strands__grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          // Fit the whole board on screen: dragging over it can't scroll the page.
          width: `min(100%, 380px, calc((100dvh - 370px) * ${cols / rows}))`,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <svg className="strands__lines" viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" aria-hidden>
          {Object.entries(found).map(([w, path]) => (
            <polyline key={w} points={line(path)} className={w === spangram ? 'is-span' : 'is-found'} />
          ))}
          {selection.length > 1 && <polyline points={line(selection)} className="is-selecting" />}
        </svg>
        {cells.map((ch, i) => {
          const foundWord = Object.entries(found).find(([, path]) => path.includes(i))?.[0]
          const hintIndex = hintPath && !foundWord ? hintPath.indexOf(i) : -1
          const spelled = hint?.spelled && hintIndex >= 0
          const cls = [
            'strands__cell',
            selection.includes(i) && 'is-selected',
            foundWord && (foundWord === spangram ? 'is-span' : 'is-found'),
            hintIndex >= 0 && 'is-hint',
            spelled && 'is-spelled',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <motion.span
              key={spelled ? `${i}-spelled` : i}
              data-cell={i}
              className={cls}
              animate={foundWord ? { scale: [1, 1.18, 1] } : spelled ? { scale: [1, 1.28, 1] } : undefined}
              transition={
                spelled
                  ? {
                      duration: 0.45,
                      delay: hintIndex * step,
                      repeat: Infinity,
                      // Same cycle length for every letter, so they keep pulsing in order.
                      repeatDelay: hintPath!.length * step + 0.9 - 0.45,
                    }
                  : undefined
              }
            >
              {ch}
            </motion.span>
          )
        })}
      </div>

      <p className={`game-flash ${message ? 'game-flash--visible' : ''}`}>{message || ' '}</p>

      <div className="strands__footer">
        <span>
          Found <strong>{Object.keys(found).length}</strong> of {words.length} theme words
        </span>
        {!done && (
          <button
            type="button"
            className={`strands__hint ${canHint ? 'is-ready' : ''}`}
            onClick={takeHint}
            disabled={!canHint}
            style={{ ['--progress' as string]: progress / WORDS_PER_HINT }}
            aria-label={canHint ? 'Use a hint' : `${progress} of ${WORDS_PER_HINT} words towards a hint`}
          >
            <span>Hint</span>
          </button>
        )}
      </div>
    </div>
  )
}
