// Builds Word Hunt boards at seal time, like NYT Strands:
// - the theme words tile the WHOLE board (no filler letters),
// - the spangram touches two opposite edges,
// - every other English word (4+ letters) that can be traced on the board is listed,
//   so the game can count them towards hints.

import { readFileSync } from 'node:fs'
import wordListPath from 'word-list'

const clean = (w) => w.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '')

function mulberry(seed) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/** A board between 5 and 8 columns wide, never wider than tall. */
function boardSize(total) {
  for (const cols of [6, 7, 8, 5]) {
    const rows = total / cols
    if (Number.isInteger(rows) && rows >= cols && rows <= 10) return { cols, rows }
  }
  return null
}

const neighbours = (i, cols, rows) => {
  const r = Math.floor(i / cols)
  const c = i % cols
  const out = []
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue
      const nr = r + dr
      const nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(nr * cols + nc)
    }
  return out
}

export function buildBoard(rawWords, rawSpangram, seed) {
  const words = rawWords.map(clean)
  const spangram = rawSpangram ? clean(rawSpangram) : null
  const total = words.reduce((n, w) => n + w.length, 0)
  const size = boardSize(total)
  if (!size) {
    const near = [36, 42, 48, 54, 56, 63, 64].map((n) => `${n}`).join(', ')
    throw new Error(`Word Hunt "${words.join(', ')}" has ${total} letters – the words must fill a whole board, e.g. ${near} letters.`)
  }
  const { cols, rows } = size
  const N = cols * rows
  const nb = Array.from({ length: N }, (_, i) => neighbours(i, cols, rows))

  for (let attempt = 0; attempt < 5000; attempt++) {
    const rand = mulberry(seed * 1000 + attempt)
    const taken = new Uint8Array(N)
    const placed = [] // [word, cells]
    let budget = 40000

    // Can the empty cells still be split among the remaining word lengths?
    const feasible = (lengths) => {
      const reach = new Set([0])
      for (const l of lengths) for (const s of [...reach]) reach.add(s + l)
      const minLen = Math.min(...lengths)
      const seen = new Uint8Array(N)
      for (let i = 0; i < N; i++) {
        if (taken[i] || seen[i]) continue
        let size = 0
        const stack = [i]
        seen[i] = 1
        while (stack.length) {
          const c = stack.pop()
          size++
          for (const n of nb[c]) if (!taken[n] && !seen[n]) (seen[n] = 1), stack.push(n)
        }
        if (size < minLen || !reach.has(size)) return false
      }
      return true
    }

    // Straight lines are too easy to spot: words bend at least once, 6+ letters twice.
    const bends = (path) => {
      let turns = 0
      for (let i = 2; i < path.length; i++)
        if (path[i] - path[i - 1] !== path[i - 1] - path[i - 2]) turns++
      return turns >= (path.length >= 6 ? 2 : path.length >= 4 ? 1 : 0)
    }

    const freeNeighbours = (c) => nb[c].reduce((n, x) => n + (taken[x] ? 0 : 1), 0)
    // Prefer cells with few free neighbours (keeps the board from getting holes), with some randomness.
    const order = (cells) =>
      cells
        .map((c) => [c, freeNeighbours(c) + rand() * 2.5])
        .sort((a, b) => a[1] - b[1])
        .map((x) => x[0])

    // Grows paths of `len` cells from `path`, calling `done` for each complete one until it returns true.
    const grow = (path, len, done, mustTouch) => {
      if (--budget < 0) return false
      if (path.length === len) return (!mustTouch || path.some(mustTouch)) && bends(path) && done(path)
      const last = path[path.length - 1]
      for (const n of order(nb[last].filter((x) => !taken[x]))) {
        taken[n] = 1
        path.push(n)
        if (grow(path, len, done, mustTouch)) return true
        path.pop()
        taken[n] = 0
      }
      return false
    }

    const fill = (remaining) => {
      if (!remaining.length) return true
      if (budget < 0) return false
      let first = 0
      while (taken[first]) first++
      // Words of the same length are interchangeable for the shape, so try each length once.
      const lengths = [...new Set(remaining.map((w) => w.length))].sort(() => rand() - 0.5)
      for (const len of lengths) {
        const idx = remaining.findIndex((w) => w.length === len)
        const word = remaining[idx]
        const rest = remaining.filter((_, i) => i !== idx)
        taken[first] = 1
        const ok = grow([first], len, (path) => {
          if (rest.length && !feasible(rest.map((w) => w.length))) return false
          placed.push([word, rand() < 0.5 ? [...path] : [...path].reverse()])
          if (fill(rest)) return true
          placed.pop()
          return false
        })
        if (ok) return true
        taken[first] = 0
      }
      return false
    }

    let others = words
    if (spangram) {
      others = words.filter((w) => w !== spangram)
      const dirs = []
      if (spangram.length >= cols) dirs.push('h')
      if (spangram.length >= rows) dirs.push('v')
      if (!dirs.length) throw new Error(`Spangram ${spangram} is too short to cross the ${cols}×${rows} board.`)
      const dir = dirs[Math.floor(rand() * dirs.length)]
      const startSide = dir === 'h' ? Array.from({ length: rows }, (_, r) => r * cols) : Array.from({ length: cols }, (_, c) => c)
      const touch = dir === 'h' ? (c) => c % cols === cols - 1 : (c) => Math.floor(c / cols) === rows - 1
      const start = startSide[Math.floor(rand() * startSide.length)]
      taken[start] = 1
      const ok = grow(
        [start],
        spangram.length,
        (path) => {
          if (!feasible(others.map((w) => w.length))) return false
          placed.push([spangram, rand() < 0.5 ? [...path] : [...path].reverse()])
          if (fill(others)) return true
          placed.pop()
          return false
        },
        touch,
      )
      if (!ok) continue
    } else if (!fill(others)) continue

    const cells = Array(N).fill('')
    const paths = {}
    for (const [word, path] of placed) {
      paths[word] = path
      path.forEach((c, i) => (cells[c] = word[i]))
    }
    return { cols, rows, cells, paths }
  }
  throw new Error(`Could not build a board for ${words.join(', ')}`)
}

let trie = null
function dictionary() {
  if (trie) return trie
  trie = {}
  for (const w of readFileSync(wordListPath, 'utf8').split('\n')) {
    if (w.length < 4 || w.length > 12 || !/^[a-z]+$/.test(w)) continue
    let node = trie
    for (const ch of w.toUpperCase()) node = node[ch] ??= {}
    node.$ = true
  }
  return trie
}

/** Every dictionary word of 4+ letters that can be traced on the board, theme words excluded. */
export function boardWords(board) {
  const { cols, rows, cells, paths } = board
  const theme = new Set(Object.keys(paths))
  const found = new Set()
  const used = new Uint8Array(cells.length)
  const walk = (i, node, word) => {
    const next = node[cells[i]]
    if (!next) return
    word += cells[i]
    if (next.$ && word.length >= 4 && !theme.has(word)) found.add(word)
    used[i] = 1
    for (const n of neighbours(i, cols, rows)) if (!used[n]) walk(n, next, word)
    used[i] = 0
  }
  const root = dictionary()
  for (let i = 0; i < cells.length; i++) walk(i, root, '')
  return [...found].sort()
}
