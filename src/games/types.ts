// Data shapes of every mini game. The actual puzzles live in src/games/schedule.ts.

export type WordleGame = {
  type: 'wordle'
  /** The word to guess. Any length works (Czech letters too – the keyboard then shows them). */
  word: string
}

export type ConnectionsGame = {
  type: 'connections'
  /** Exactly 4 groups of 4 items, ordered from easiest to hardest. */
  groups: { name: string; items: [string, string, string, string] }[]
}

export type StrandsGame = {
  type: 'strands'
  theme: string
  /** Words hidden in the letter grid. */
  words: string[]
  /** Optional word that spans the theme (highlighted in gold). Must also be in `words`. */
  spangram?: string
  /** Added by `npm run seal`: the letters tile the whole board, so all words together must fill a rectangle (e.g. 42, 48 or 63 letters). */
  board?: { cols: number; rows: number; cells: string[]; paths: Record<string, number[]> }
  /** Added by `npm run seal`: other English words (4+ letters) that can be traced on the board; they count towards hints. */
  extraWords?: string[]
}

export type PinpointGame = {
  type: 'pinpoint'
  /** Five clues, revealed one at a time. */
  clues: [string, string, string, string, string]
  /** What is shown as the solution. */
  answer: string
  /** Accepted guesses: a guess is correct if it contains any of these (case and diacritics ignored). */
  accept: string[]
  /** Only exact guesses count: the guess must equal the answer or one of `accept` (case and diacritics still ignored). */
  exact?: boolean
}

/** One song to recognise. */
export type Song = {
  /**
   * Deezer track id of the exact recording to play – the number in a deezer.com/track/… link.
   * Most reliable; if left out, `deezerQuery` is searched and the top result is used.
   */
  deezerId?: number
  /** Deezer search used when there is no id, e.g. 'artist:"Wham!" track:"Last Christmas"'. */
  deezerQuery: string
  /** Correct answer. Any version or cover with this title counts as right... */
  title: string
  artist: string
  /** ...unless this is true: then only songs by this artist count (for common titles). */
  requireArtist?: boolean
  /** Shown as the artist once the round is over, e.g. with featured artists. Defaults to `artist`. */
  credit?: string
}

/** A round of a multi-song day, e.g. { label: 'Czech', ...song }. */
export type SongRound = Song & { label: string }

/** Either a single song, or several rounds shown as tabs (e.g. Czech / International / Drum & bass). */
export type SonglessGame = { type: 'songless' } & ((Song & { rounds?: undefined }) | { rounds: SongRound[] })

export type PhotoGame = {
  type: 'photo'
  /** Image path inside /public (e.g. 'photos/day7.jpg') or a full URL. */
  image: string
  question: string
  /** Possible answers; the first one is correct (they are shuffled on screen). */
  options: string[]
}

export type TimelineGame = {
  type: 'timeline'
  prompt: string
  /** Events in the CORRECT order (oldest first). They are shuffled on screen. */
  events: { text: string; date: string }[]
}

export type SecretWordGame = {
  type: 'secret'
  /** Each row: a clue, its answer and which letter of the answer is part of the secret. */
  rows: { clue: string; answer: string; secretIndex: number }[]
  /** How the secret word is shown once solved, e.g. with a space ('LOVE YOU'). Defaults to the letters joined. */
  secretText?: string
  /** Shown once solved. */
  message: string
}

export type Game = (
  | WordleGame
  | ConnectionsGame
  | StrandsGame
  | PinpointGame
  | SonglessGame
  | PhotoGame
  | TimelineGame
  | SecretWordGame
) & {
  /**
   * Raise this (2, 3, …) when a day's puzzle is changed after it may have been played:
   * results saved for an older version no longer count, so the day opens fresh.
   */
  version?: number
}

export type GameType = Game['type']

export type GameResult = {
  won: boolean
  /** Short summary, e.g. "Solved in 3/6". */
  detail: string
  /** Number of songs of a multi-round Name That Tune, so a result from before a day got rounds doesn't count. */
  rounds?: number
  /** The game's `version` when this result was saved. */
  version?: number
}

/** Props every game component receives. */
export type GameProps<G extends Game> = {
  game: G
  day: number
  onFinish: (result: GameResult) => void
}
