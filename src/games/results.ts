import { useCallback, useEffect, useState } from 'react'
import { YEAR } from '../content'
import { vault } from '../vault'
import type { GameResult } from './types'

const KEY = `tami-advent-${YEAR}:games`

/** Finished mini games, saved in localStorage. */
export function useGameResults() {
  const [results, setResults] = useState<Record<number, GameResult>>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}')
    } catch {
      return {}
    }
  })

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(results))
  }, [results])

  const save = useCallback((day: number, result: GameResult) => {
    setResults((prev) => ({ ...prev, [day]: { ...result, version: vault.schedule[day]?.version } }))
  }, [])

  const reset = useCallback(() => setResults({}), [])

  // A result only counts for the game as it is now: when a day's puzzle was changed after it
  // was played (a new `version`, or a song day extended to several rounds), it opens fresh again.
  const resultFor = useCallback(
    (day: number): GameResult | undefined => {
      const r = results[day]
      const game = vault.schedule[day]
      if (!r || !game) return r
      if ((r.version ?? 1) !== (game.version ?? 1)) return undefined
      if (game.type === 'songless' && (game.rounds?.length ?? 1) !== (r.rounds ?? 1)) return undefined
      return r
    },
    [results],
  )

  return { results, resultFor, save, reset }
}
