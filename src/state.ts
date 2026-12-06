import { useCallback, useEffect, useState } from 'react'
import { YEAR } from './content'

const OPENED_KEY = `tami-advent-${YEAR}:opened`
const TEST_KEY = `tami-advent-${YEAR}:test-day`

/** Test mode is only active when the URL contains ?test */
export const isTestMode = new URLSearchParams(window.location.search).has('test')

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

/** Days that were already scratched open. */
export function useOpenedDays() {
  const [opened, setOpened] = useState<number[]>(() => readJson<number[]>(OPENED_KEY, []))

  useEffect(() => {
    localStorage.setItem(OPENED_KEY, JSON.stringify(opened))
  }, [opened])

  const markOpened = useCallback((day: number) => {
    setOpened((prev) => (prev.includes(day) ? prev : [...prev, day].sort((a, b) => a - b)))
  }, [])

  const reset = useCallback(() => setOpened([]), [])

  return { opened, markOpened, reset }
}

/**
 * Simulated day for testing (only with ?test).
 * null = real date, 0 = before December, 1–24 = that December day, 25 = everything unlocked.
 */
export function useTestDay() {
  const [testDay, setTestDay] = useState<number | null>(() =>
    isTestMode ? readJson<number | null>(TEST_KEY, null) : null,
  )

  useEffect(() => {
    if (isTestMode) localStorage.setItem(TEST_KEY, JSON.stringify(testDay))
  }, [testDay])

  return [testDay, setTestDay] as const
}

/** Returns the current date, or a simulated one in test mode. */
export function useNow(testDay: number | null) {
  const [real, setReal] = useState(() => new Date())

  // Refresh every minute so a door unlocks at midnight without reloading.
  useEffect(() => {
    const id = window.setInterval(() => setReal(new Date()), 60_000)
    const onVisible = () => document.visibilityState === 'visible' && setReal(new Date())
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  if (testDay === null) return real
  if (testDay === 0) return new Date(YEAR, 10, 30, 12)
  return new Date(YEAR, 11, testDay, 12)
}

export function isUnlocked(day: number, now: Date) {
  return now.getTime() >= new Date(YEAR, 11, day).getTime()
}

export function isToday(day: number, now: Date) {
  return now.getFullYear() === YEAR && now.getMonth() === 11 && now.getDate() === day
}
