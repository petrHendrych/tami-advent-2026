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
    setResults((prev) => ({ ...prev, [day]: result }))
  }, [])

  const reset = useCallback(() => setResults({}), [])

  // A result only counts for the game as it is now: when a song day was extended to several
  // rounds after it was played, it opens fresh again.
  const resultFor = useCallback(
    (day: number): GameResult | undefined => {
      const r = results[day]
      const game = vault.schedule[day]
      if (r && game?.type === 'songless' && (game.rounds?.length ?? 1) !== (r.rounds ?? 1)) return undefined
      return r
    },
    [results],
  )

  return { results, resultFor, save, reset }
}
