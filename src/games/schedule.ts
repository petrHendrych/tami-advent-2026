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
    // DRAFT
    type: 'pinpoint',
    clues: ['Needles', 'Lights', 'Baubles', 'Star on top', 'Presents underneath'],
    answer: 'Christmas tree',
    accept: ['tree', 'stromec', 'smrk', 'jedl'],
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
    image: 'photos/day5.jpg',
    question: 'Which drive was this?',
    options: ['First drive to Rakovice', 'Trip to Drage', 'Drive to Čajka v oblakoch', 'Trip to Opava'],
  },
  6: {
    // DRAFT
    type: 'strands',
    theme: 'Prague in December',
    words: ['TRDELNIK', 'CANDLES', 'LIGHTS', 'CAROLS', 'PUNCH', 'MARKET'],
    spangram: 'MARKET',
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
    // DRAFT – callbacks to day 3
    type: 'pinpoint',
    clues: ['Calathea', 'Tyler concert', 'Spinach', 'The Grinch', 'Christmas tree'],
    answer: 'Green things',
    accept: ['green', 'zelen'],
  },
  10: {
    // DRAFT
    type: 'timeline',
    prompt: 'Christmas songs – oldest first',
    events: [
      { text: 'White Christmas', date: '1942' },
      { text: 'Jingle Bell Rock', date: '1957' },
      { text: 'Last Christmas', date: '1984' },
      { text: 'All I Want for Christmas Is You', date: '1994' },
      { text: 'Santa Tell Me', date: '2014' },
    ],
  },
  11: {
    // DRAFT – please confirm the question and the right answer (first option)
    type: 'photo',
    image: 'photos/day11.jpg',
    question: 'Where were we?',
    options: ['Drage', 'Kos', 'Opava', 'Rakovice'],
  },
  12: {
    type: 'songless',
    deezerId: 4208859922,
    deezerQuery: 'artist:"KAROL G" track:"BbY WOW"',
    title: 'BbY WOW',
    artist: 'KAROL G',
  },
  13: {
    // DRAFT – callback to the Kos holiday
    type: 'strands',
    theme: 'Greek holiday',
    words: ['ISLAND', 'SUNSET', 'OLIVES', 'BEACH', 'GYROS', 'OUZO', 'KOS'],
    spangram: 'ISLAND',
  },
  14: {
    // DRAFT
    type: 'timeline',
    prompt: 'Christmas firsts – oldest first',
    events: [
      { text: 'First Christmas card', date: '1843' },
      { text: 'Christmas crackers invented', date: '1847' },
      { text: 'Electric lights on a Christmas tree', date: '1882' },
      { text: 'First Rockefeller Center tree', date: '1931' },
      { text: 'Rudolph the Red-Nosed Reindeer created', date: '1939' },
    ],
  },
  15: { type: 'wordle', word: 'STICKA' },
  16: {
    // DRAFT
    type: 'pinpoint',
    clues: ['Glass', 'Tiny village', 'Water', 'Shake it', 'Falling snow'],
    answer: 'Snow globe',
    accept: ['globe', 'snehov', 'koule'],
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
    // DRAFT – please confirm the question and the right answer (first option)
    type: 'photo',
    image: 'photos/day19.jpg',
    question: 'Which city are these Christmas lights in?',
    options: ['Vienna', 'Prague', 'Bratislava', 'Budapest'],
  },
  20: {
    // DRAFT
    type: 'strands',
    theme: 'Winter evening',
    words: ['BLANKET', 'CANDLE', 'CUDDLE', 'COCOA', 'MOVIE', 'SOCKS', 'COZY'],
    spangram: 'BLANKET',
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
    // DRAFT – the final message is yours to write
    type: 'secret',
    rows: [
      { clue: 'One of our plants, starts with C', answer: 'CALATHEA', secretIndex: 2 },
      { clue: 'Greek island of our holiday', answer: 'KOS', secretIndex: 1 },
      { clue: 'Vlado ___ (trip to Rakovice)', answer: 'VACH', secretIndex: 0 },
      { clue: 'Colour of the Tyler concert', answer: 'GREEN', secretIndex: 2 },
    ],
    message: 'Merry Christmas, Tami ♥',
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
