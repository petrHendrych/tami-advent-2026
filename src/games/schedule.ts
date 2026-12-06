import type { ConnectionsGame, Game } from './types'

// ─────────────────────────────────────────────────────────────
// The mini game of every day. ALL PUZZLES BELOW ARE PLACEHOLDERS –
// replace them with personal ones. Types are documented in ./types.ts.
// ─────────────────────────────────────────────────────────────

// Groups are listed from easiest to hardest (colours: gold, green, pink, purple).
const connectionsUs: ConnectionsGame = {
  type: 'connections',
  groups: [
    { name: 'Our plants', items: ['Pothos', 'Calathea', 'Orchid', 'Ficus'] },
    { name: 'Tyler concert', items: ['Green', 'Fireworks', 'Singing', 'Prague'] },
    { name: 'Our holiday in Kos', items: ['Car', 'Island', 'All inclusive', 'Asklepion'] },
    { name: 'Trip to Rakovice', items: ['Deers', 'Šuki kebab', 'Vlado Vach', 'Kúty'] },
  ],
}

// DRAFT – waiting for approval.
const connectionsChristmas: ConnectionsGame = {
  type: 'connections',
  groups: [
    { name: 'Christmas movies', items: ['Elf', 'Home Alone', 'Love Actually', 'Klaus'] },
    { name: 'Kinds of paper', items: ['Wrapping', 'Tissue', 'Baking', 'Toilet'] },
    { name: "Santa's reindeer", items: ['Dancer', 'Prancer', 'Comet', 'Cupid'] },
    { name: 'Artists of our songs', items: ['Kirschner', 'Patejdl', 'Karol G', 'Bulhar'] },
  ],
}

// DRAFT – waiting for approval.
const connectionsCzech: ConnectionsGame = {
  type: 'connections',
  groups: [
    { name: 'Winter sports', items: ['Ski', 'Sled', 'Skates', 'Bobsleigh'] },
    { name: 'Czech Christmas food', items: ['Kapr', 'Vánočka', 'Cukroví', 'Salát'] },
    { name: 'Czech fairy tales', items: ['Popelka', 'Pyšná princezna', 'S čerty nejsou žerty', 'Princezna ze mlejna'] },
    { name: 'Christmas traditions', items: ['Lead pouring', 'Cutting an apple', 'Throwing a shoe', 'Walnut boats'] },
  ],
}

export const schedule: Record<number, Game> = {
  1: { type: 'wordle', word: 'ADVENT' },
  2: {
    type: 'pinpoint',
    clues: ['Turkey', 'Mince pies', 'Pudding', 'Eggnog', 'Gingerbread'],
    answer: 'Christmas food',
    accept: ['food', 'dinner', 'meal', 'feast', 'treat', 'eat'],
  },
  3: connectionsUs,
  4: {
    type: 'songless',
    deezerId: 1091608002,
    deezerQuery: 'artist:"Vašo Patejdl" track:"Ak nie si moja"',
    title: 'Ak nie si moja',
    artist: 'Vašo Patejdl',
  },
  5: {
    type: 'photo',
    image: 'placeholders/tree.svg',
    question: "What's in the picture?",
    options: ['Christmas tree', 'Snowman', 'Present', 'Candle'],
  },
  6: {
    type: 'strands',
    theme: 'In the mountains',
    words: ['SNOWBOARD', 'CHAIRLIFT', 'CABIN', 'SLOPE', 'PEAK', 'SKIS'],
    spangram: 'SNOWBOARD',
  },
  7: {
    type: 'songless',
    deezerId: 6945797,
    deezerQuery: 'artist:"Jana Kirschner" track:"Modra"',
    title: 'Modra',
    artist: 'Jana Kirschner',
    requireArtist: true,
  },
  8: { type: 'wordle', word: 'WRAPPED' },
  9: {
    type: 'pinpoint',
    clues: ['Sleigh', 'North Pole', 'Elves', 'Red coat', 'Reindeer'],
    answer: 'Santa Claus',
    accept: ['santa', 'claus', 'father christmas', 'st nick', 'saint nick'],
  },
  10: {
    type: 'timeline',
    prompt: 'Put these days in order',
    events: [
      { text: 'St Nicholas Day', date: 'Dec 6' },
      { text: 'St Lucy’s Day', date: 'Dec 13' },
      { text: 'Winter solstice', date: 'Dec 21' },
      { text: 'Christmas Eve', date: 'Dec 24' },
      { text: "New Year's Eve", date: 'Dec 31' },
    ],
  },
  11: {
    type: 'photo',
    image: 'placeholders/snowman.svg',
    question: 'Who is this?',
    options: ['Snowman', 'Angel', 'Santa', 'Elf'],
  },
  12: {
    type: 'songless',
    deezerId: 4208859922,
    deezerQuery: 'artist:"KAROL G" track:"BbY WOW"',
    title: 'BbY WOW',
    artist: 'KAROL G',
  },
  13: {
    type: 'strands',
    theme: 'Christmas baking',
    words: ['CINNAMON', 'VANILLA', 'BUTTER', 'FLOUR', 'SUGAR', 'EGGS'],
    spangram: 'CINNAMON',
  },
  14: {
    type: 'timeline',
    prompt: 'Oldest invention first',
    events: [
      { text: 'Printing press', date: '1450' },
      { text: 'Steam engine', date: '1712' },
      { text: 'Telephone', date: '1876' },
      { text: 'Internet', date: '1983' },
      { text: 'Smartphone', date: '2007' },
    ],
  },
  15: { type: 'wordle', word: 'STICKA' },
  16: {
    type: 'pinpoint',
    clues: ['Snowflake', 'Frost', 'Icicle', 'Ice rink', 'Snow Queen'],
    answer: 'Ice and cold',
    accept: ['ice', 'cold', 'frozen', 'freez', 'winter', 'frost'],
  },
  17: {
    type: 'songless',
    deezerId: 2071505847,
    deezerQuery: 'artist:"CA$HANOVA BULHAR" track:"Praha den a noc"',
    title: 'Praha den a noc',
    artist: 'Ca$hanova Bulhar',
  },
  18: connectionsChristmas,
  19: {
    type: 'photo',
    image: 'placeholders/gift.svg',
    question: "What's under the tree?",
    options: ['A present', 'A sled', 'Skis', 'A cat'],
  },
  20: {
    type: 'strands',
    theme: 'Winter animals',
    words: ['REINDEER', 'SQUIRREL', 'PENGUIN', 'HARE', 'FOX', 'OWL'],
  },
  21: { type: 'wordle', word: 'SANDY' },
  22: connectionsCzech,
  23: {
    type: 'songless',
    deezerId: 2420006465,
    deezerQuery: 'artist:"Maria Cirova" track:"Vloupám se"',
    title: 'Vloupám se',
    artist: 'Maria Čírová',
  },
  24: {
    type: 'secret',
    rows: [
      { clue: "Santa's ride", answer: 'SLEIGH', secretIndex: 1 },
      { clue: 'It falls in winter', answer: 'SNOW', secretIndex: 2 },
      { clue: 'December 24th is Christmas ___', answer: 'EVE', secretIndex: 1 },
      { clue: 'Presents go under it', answer: 'TREE', secretIndex: 2 },
    ],
    message: 'Your final message goes here ♥',
  },
}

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
