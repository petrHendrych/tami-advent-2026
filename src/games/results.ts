import { useCallback, useEffect, useState } from 'react'
import { YEAR } from '../content'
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

  return { results, save, reset }
}
