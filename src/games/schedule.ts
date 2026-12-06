import type { Game } from './types'

// The puzzles themselves are encrypted – see private/schedule.ts and README.
export const gameInfo: Record<Game['type'], { name: string; how: string }> = {
  wordle: { name: 'Word Guess', how: 'Guess the word in 6 tries. Green = right spot, gold = in the word but somewhere else.' },
  connections: { name: 'Four by Four', how: 'Find 4 groups of 4 things that have something in common. You can make 4 mistakes.' },
  strands: { name: 'Word Hunt', how: 'Find the theme words hidden in the grid. Drag your finger across touching letters.' },
  pinpoint: { name: 'Common Thread', how: 'Clues are revealed one by one. Guess what they have in common – the sooner the better.' },
  songless: { name: 'Name That Tune', how: 'Can you recognise the song? Every guess or skip makes the clip longer.' },
  photo: { name: 'Blurry Photo', how: 'The photo gets sharper with every wrong guess. How fast can you get it?' },
  timeline: { name: 'Timeline', how: 'Put the events in order, oldest at the top. Drag them by the handle.' },
  secret: { name: 'Secret Word', how: 'Fill in the words from the clues. The highlighted letters spell the secret word.' },
}
