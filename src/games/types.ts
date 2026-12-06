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
}

export type PinpointGame = {
  type: 'pinpoint'
  /** Five clues, revealed one at a time. */
  clues: [string, string, string, string, string]
  /** What is shown as the solution. */
  answer: string
  /** Accepted guesses: a guess is correct if it contains any of these (case and diacritics ignored). */
  accept: string[]
}

export type SonglessGame = {
  type: 'songless'
  /** Deezer search used to find the preview, e.g. 'artist:"Wham!" track:"Last Christmas"'. */
  deezerQuery: string
  /** Or a fixed Deezer track id (more reliable once you know it). */
  deezerId?: number
  title: string
  artist: string
}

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
  /** Shown once solved. */
  message: string
}

export type Game =
  | WordleGame
  | ConnectionsGame
  | StrandsGame
  | PinpointGame
  | SonglessGame
  | PhotoGame
  | TimelineGame
  | SecretWordGame

export type GameType = Game['type']

export type GameResult = {
  won: boolean
  /** Short summary, e.g. "Solved in 3/6". */
  detail: string
}

/** Props every game component receives. */
export type GameProps<G extends Game> = {
  game: G
  day: number
  onFinish: (result: GameResult) => void
}
