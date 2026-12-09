import { LockKeyhole } from 'lucide-react'
import { useEffect, useState } from 'react'
import App from './App'
import { Snow } from './components/Snow'
import { site } from './content'
import { unlock, watchForUpdates, type UnlockResult } from './vault'

const messages: Record<Exclude<UnlockResult, 'ok'>, string> = {
  'no-key': 'This calendar is private. Open it with your personal link.',
  'wrong-key': 'This link doesn’t open the calendar. Check that you copied all of it.',
  offline: 'Couldn’t load the calendar. Check your connection and try again.',
}

/** Shows the calendar only once the personal content has been decrypted. */
export function Gate() {
  const [state, setState] = useState<UnlockResult | 'loading'>('loading')

  useEffect(() => {
    unlock().then((result) => {
      setState(result)
      if (result === 'ok') watchForUpdates()
    })
  }, [])

  if (state === 'ok') return <App />
  if (state === 'loading') return null

  return (
    <>
      <Snow />
      <div className="glow" aria-hidden />
      <main className="locked">
        <LockKeyhole size={34} strokeWidth={1.25} />
        <h1 className="title">
          {site.titleLine1}
          <em>{site.titleLine2}</em>
        </h1>
        <p className="subtitle">{messages[state]}</p>
        {state === 'offline' && (
          <button type="button" className="btn btn--ghost" onClick={() => window.location.reload()}>
            Try again
          </button>
        )}
      </main>
    </>
  )
}
