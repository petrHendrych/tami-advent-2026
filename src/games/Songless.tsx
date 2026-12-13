import { ArrowRight, Check, Pause, Play, SkipForward, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { GameProps, Song, SonglessGame, SongRound as SongRoundDef } from './types'
import { normalize } from './util'

/** Seconds of the clip unlocked for each attempt. */
const CLIPS = [1, 2, 4, 7, 11, 16]

type DeezerTrack = {
  id: number
  title: string
  preview: string
  artist: { name: string }
  album?: { cover_small?: string }
}

type Suggestion = { id: number; title: string; artist: string; cover?: string }
type Guess = { label: string; right: boolean; skipped?: boolean }
/** Progress of one round; kept by the parent so switching tabs doesn't lose it. */
type RoundSave = { attempt: number; guesses: Guess[]; state: 'playing' | 'won' | 'lost' }
const fresh = (): RoundSave => ({ attempt: 0, guesses: [], state: 'playing' })

/** Title without version info: "Ak Nie Si Moja (Verzia '99)" → "ak nie si moja". */
const titleKey = (title: string) =>
  normalize(title.replace(/\s*[([].*?[)\]]/g, '').replace(/\s+-\s+.*$/, ''))
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Deezer does not allow normal browser requests from other sites, but it supports JSONP. */
function deezer<T>(path: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const cb = `__deezer_${Math.random().toString(36).slice(2)}`
    const script = document.createElement('script')
    const w = window as unknown as Record<string, unknown>
    const cleanup = () => {
      clearTimeout(timer)
      delete w[cb]
      script.remove()
    }
    const timer = setTimeout(() => {
      cleanup()
      reject(new Error('timeout'))
    }, 10000)
    w[cb] = (data: T & { error?: unknown }) => {
      cleanup()
      if (data && data.error) reject(new Error('deezer error'))
      else resolve(data)
    }
    script.onerror = () => {
      cleanup()
      reject(new Error('network'))
    }
    script.src = `https://api.deezer.com${path}${path.includes('?') ? '&' : '?'}output=jsonp&callback=${cb}`
    document.head.appendChild(script)
  })
}

/** Preview links are looked up once per song (and prefetched for all rounds). */
const previews = new Map<string, Promise<string>>()

function findPreview(song: Song): Promise<string> {
  const key = song.deezerId ? `id:${song.deezerId}` : `q:${song.deezerQuery}`
  let p = previews.get(key)
  if (!p) {
    p = (async () => {
      if (song.deezerId) {
        const t = await deezer<DeezerTrack>(`/track/${song.deezerId}`)
        if (t.preview) return t.preview
      }
      const res = await deezer<{ data: DeezerTrack[] }>(`/search?q=${encodeURIComponent(song.deezerQuery)}&limit=10`)
      const track = res.data?.find((t) => t.preview)
      if (!track) throw new Error('not found')
      return track.preview
    })()
    p.catch(() => previews.delete(key))
    previews.set(key, p)
  }
  return p
}

export function Songless({ game, onFinish }: GameProps<SonglessGame>) {
  const rounds: SongRoundDef[] = useMemo(() => game.rounds ?? [{ ...game, label: '' }], [game])
  const multi = rounds.length > 1
  const [saves, setSaves] = useState<RoundSave[]>(() => rounds.map(fresh))
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState(1)

  useEffect(() => {
    rounds.forEach((r) => findPreview(r).catch(() => {}))
  }, [rounds])

  const go = (i: number) => {
    if (i === index) return
    setDir(i > index ? 1 : -1)
    setIndex(i)
  }

  const update = (i: number, save: RoundSave) => {
    const next = saves.map((s, j) => (j === i ? save : s))
    setSaves(next)
    if (save.state === 'playing' || next.some((s) => s.state === 'playing')) return
    if (!multi) {
      const s = rounds[0]
      onFinish(
        save.state === 'won'
          ? { won: true, detail: `Got it in ${CLIPS[save.attempt]} s` }
          : { won: false, detail: `It was ${s.title} – ${s.credit ?? s.artist}` },
      )
    } else {
      const wins = next.filter((s) => s.state === 'won').length
      onFinish({ won: wins > 0, detail: `${wins} of ${rounds.length} songs guessed`, rounds: rounds.length })
    }
  }

  // After a round: offer the next one that is still open, looking forward first.
  const nextOpen = [...rounds.keys()].map((k) => (index + 1 + k) % rounds.length).find((i) => saves[i].state === 'playing')

  return (
    <div className="songless">
      {multi && (
        <nav className="rounds" role="tablist" aria-label="Rounds">
          {rounds.map((r, i) => {
            const st = saves[i].state
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                className={`rounds__tab${i === index ? ' is-active' : ''}`}
                onClick={() => go(i)}
              >
                {i === index && (
                  <motion.span layoutId="songless-round" className="rounds__pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />
                )}
                <span className={`rounds__mark is-${st}`}>
                  {st === 'won' ? <Check size={12} strokeWidth={3} /> : st === 'lost' ? <X size={12} strokeWidth={3} /> : i + 1}
                </span>
                <span className="rounds__label">{r.label}</span>
              </button>
            )
          })}
        </nav>
      )}

      <AnimatePresence mode="wait" initial={false} custom={dir}>
        <motion.div
          key={index}
          custom={dir}
          variants={{
            enter: (d: number) => ({ x: d * 48, opacity: 0 }),
            center: { x: 0, opacity: 1 },
            exit: (d: number) => ({ x: d * -48, opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <SongRound
            song={rounds[index]}
            save={saves[index]}
            onChange={(s) => update(index, s)}
            next={multi && nextOpen !== undefined ? { label: rounds[nextOpen].label, go: () => go(nextOpen) } : undefined}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

type RoundProps = {
  song: Song
  save: RoundSave
  onChange: (save: RoundSave) => void
  /** Shown once this round is over and another one is still open. */
  next?: { label: string; go: () => void }
}

function SongRound({ song, save, onChange, next }: RoundProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const { attempt, guesses, state } = save
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [query, setQuery] = useState('')
  const [reload, setReload] = useState(0)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [searching, setSearching] = useState(false)
  const raf = useRef(0)

  const over = state !== 'playing'
  const limit = over ? 30 : CLIPS[attempt]

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    findPreview(song)
      .then((url) => {
        if (cancelled || !audioRef.current) return
        audioRef.current.src = url
        audioRef.current.load()
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
    }
  }, [song, reload])

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current)
    audioRef.current?.pause()
    setIsPlaying(false)
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    return () => {
      cancelAnimationFrame(raf.current)
      audio?.pause()
    }
  }, [])

  const play = () => {
    const audio = audioRef.current
    if (!audio || status !== 'ready') return
    if (isPlaying) return stop()
    audio.currentTime = 0
    audio.play().catch(() => setIsPlaying(false))
    setIsPlaying(true)
    const tick = () => {
      const t = audio.currentTime
      setProgress(t)
      if (t >= limit || audio.ended) {
        stop()
        setProgress(0)
        return
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  const answerKey = titleKey(song.title)
  // Artist names compare on letters and digits only, with $ read as S ("Ca$hanova" = "Cashanova").
  const artistLetters = (s: string) => normalize(s).replace(/\$/g, 's').replace(/[^a-z0-9]/g, '')
  const artistKey = artistLetters(song.artist)

  /**
   * A picked song counts if its title matches (bracketed extras like "(Live)" are ignored), by any artist –
   * or only by the answer's artist with `requireArtist`. Longer titles ("Modra live") count only from the same artist.
   * Typed text counts if it starts with the title (it may add the artist, which `requireArtist` then needs).
   */
  const isCorrect = (title: string, artist?: string) => {
    const k = titleKey(title)
    const exact = k === answerKey
    const prefix = k.startsWith(answerKey + ' ')
    if (artist === undefined) return (exact || prefix) && (!song.requireArtist || artistLetters(title).includes(artistKey))
    const sameArtist = artistLetters(artist).includes(artistKey)
    return song.requireArtist ? (exact || prefix) && sameArtist : exact || (prefix && sameArtist)
  }

  const commit = (guess: Guess | null) => {
    if (over) return
    stop()
    setQuery('')
    setSuggestions([])
    const nextGuesses = [...guesses, guess ?? { label: 'Skipped', right: false, skipped: true }]
    if (guess?.right) onChange({ attempt, guesses: nextGuesses, state: 'won' })
    else if (attempt === CLIPS.length - 1) onChange({ attempt, guesses: nextGuesses, state: 'lost' })
    else onChange({ attempt: attempt + 1, guesses: nextGuesses, state: 'playing' })
  }

  const fromSuggestion = (s: Suggestion): Guess => ({ label: `${s.title} – ${s.artist}`, right: isCorrect(s.title, s.artist) })

  // Live search in the Deezer catalogue while typing.
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setSuggestions([])
      setSearching(false)
      return
    }
    let cancelled = false
    setSearching(true)
    const timer = setTimeout(() => {
      deezer<{ data: DeezerTrack[] }>(`/search?q=${encodeURIComponent(q)}&limit=15`)
        .then((res) => {
          if (cancelled) return
          const seen = new Set<string>()
          const list: Suggestion[] = []
          for (const t of res.data ?? []) {
            const key = normalize(`${t.title}|${t.artist.name}`)
            if (seen.has(key)) continue
            seen.add(key)
            list.push({ id: t.id, title: t.title, artist: t.artist.name, cover: t.album?.cover_small })
          }
          setSuggestions(list.slice(0, 6))
        })
        .catch(() => !cancelled && setSuggestions([]))
        .finally(() => !cancelled && setSearching(false))
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query])

  return (
    <>
      <audio ref={audioRef} preload="auto" playsInline />

      <div className="songless__player">
        <div className="songless__bar">
          {CLIPS.map((c, i) => (
            <span
              key={i}
              className={`songless__seg ${i <= attempt || over ? 'is-open' : ''}`}
              style={{ flexGrow: c - (CLIPS[i - 1] ?? 0) }}
            />
          ))}
          <motion.span className="songless__fill" animate={{ width: `${(Math.min(progress, 16) / 16) * 100}%` }} transition={{ duration: 0.05 }} />
        </div>
        <div className="songless__controls">
          <span className="songless__time">{over ? 'Full clip' : `${limit} s`}</span>
          <motion.button
            type="button"
            className="songless__play"
            onClick={play}
            disabled={status !== 'ready'}
            whileTap={{ scale: 0.92 }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={28} /> : <Play size={28} style={{ marginLeft: 3 }} />}
          </motion.button>
          <span className="songless__time">{attempt + 1} / 6</span>
        </div>
        {status === 'loading' && <p className="songless__status">Loading the song…</p>}
        {status === 'error' && (
          <p className="songless__status">
            Couldn't load the song.{' '}
            <button type="button" className="link" onClick={() => setReload((r) => r + 1)}>
              Try again
            </button>
          </p>
        )}
      </div>

      {over ? (
        <motion.div className="songless__answer" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <strong>{song.title}</strong>
          <span>{song.credit ?? song.artist}</span>
          {next && (
            <button type="button" className="btn songless__next" onClick={next.go}>
              Next: {next.label} <ArrowRight size={16} />
            </button>
          )}
        </motion.div>
      ) : (
        <div className="songless__guess">
          <form
            className="answer-form"
            onSubmit={(e) => {
              e.preventDefault()
              const text = query.trim()
              if (!text) return
              commit(suggestions[0] ? fromSuggestion(suggestions[0]) : { label: text, right: isCorrect(text) })
            }}
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a song or artist"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
            />
          </form>
          {searching && suggestions.length === 0 && <p className="songless__status">Searching…</p>}
          {suggestions.length > 0 && (
            <ul className="songless__suggest">
              {suggestions.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => commit(fromSuggestion(s))}>
                    {s.cover ? (
                      <img src={s.cover} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
                    ) : (
                      <span className="songless__nocover" />
                    )}
                    <span>
                      <strong>{s.title}</strong>
                      <small>{s.artist}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="game-actions">
            <button type="button" className="btn btn--ghost" onClick={() => commit(null)}>
              <SkipForward size={16} />{' '}
              {attempt === CLIPS.length - 1 ? 'Give up' : `Skip (+${CLIPS[attempt + 1] - CLIPS[attempt]} s)`}
            </button>
          </div>
        </div>
      )}

      <ol className="songless__guesses">
        {Array.from({ length: 6 }, (_, i) => {
          const g = guesses[i]
          return (
            <li key={i} className={g ? (g.right ? 'is-right' : g.skipped ? 'is-skip' : 'is-wrong') : ''}>
              {g?.label ?? ''}
            </li>
          )
        })}
      </ol>
    </>
  )
}
