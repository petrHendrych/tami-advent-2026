import type { ConnectionsGame, Game } from './types'

// ─────────────────────────────────────────────────────────────
// The mini game of every day. ALL PUZZLES BELOW ARE PLACEHOLDERS –
// replace them with personal ones. Types are documented in ./types.ts.
// ─────────────────────────────────────────────────────────────

const connectionsA: ConnectionsGame = {
  type: 'connections',
  groups: [
    { name: 'Zimní sporty', items: ['Lyže', 'Brusle', 'Sáně', 'Boby'] },
    { name: 'Vánoční cukroví', items: ['Linecké', 'Vanilkové rohlíčky', 'Perníčky', 'Kokosky'] },
    { name: 'Vánoční pohádky', items: ['Popelka', 'S čerty nejsou žerty', 'Pyšná princezna', 'Princezna ze mlejna'] },
    { name: 'Vánoční zvyky', items: ['Lití olova', 'Krájení jablka', 'Házení střevícem', 'Pouštění lodiček'] },
  ],
}

const connectionsB: ConnectionsGame = {
  type: 'connections',
  groups: [
    { name: 'Zimní oblečení', items: ['Šála', 'Čepice', 'Rukavice', 'Kulich'] },
    { name: 'Ozdoby na stromeček', items: ['Baňka', 'Řetěz', 'Špička', 'Hvězda'] },
    { name: 'Vesmír', items: ['Měsíc', 'Planeta', 'Galaxie', 'Meteor'] },
    { name: 'Sobi Santa Clause', items: ['Kometa', 'Blesk', 'Amor', 'Tanečník'] },
  ],
}

export const songPool = [
  'Last Christmas – Wham!',
  'All I Want for Christmas Is You – Mariah Carey',
  'Půlnoční – Václav Neckář',
  "It's Beginning to Look a Lot Like Christmas – Michael Bublé",
  'Jingle Bell Rock – Bobby Helms',
  'Let It Snow! – Dean Martin',
  'Feliz Navidad – José Feliciano',
  'Santa Tell Me – Ariana Grande',
  'Rockin’ Around the Christmas Tree – Brenda Lee',
  'Driving Home for Christmas – Chris Rea',
  'Happy Xmas (War Is Over) – John Lennon',
  'Underneath the Tree – Kelly Clarkson',
  'Mistletoe – Justin Bieber',
  'Do They Know It’s Christmas? – Band Aid',
  'Purpurová – Karel Gott',
  'Vánoce hrou bláznivou – Karel Gott',
  'Sněží – Hana Zagorová',
  'Rolničky, rolničky – Waldemar Matuška',
]

export const schedule: Record<number, Game> = {
  1: { type: 'wordle', word: 'DÁREK' },
  2: {
    type: 'pinpoint',
    clues: ['Kapr', 'Bramborový salát', 'Rybí polévka', 'Řízek', 'Vánočka'],
    answer: 'Štědrovečerní večeře',
    accept: ['vecer', 'jidl', 'stedr', 'menu', 'jideln'],
  },
  3: {
    type: 'songless',
    deezerQuery: 'artist:"Wham!" track:"Last Christmas"',
    title: 'Last Christmas',
    artist: 'Wham!',
  },
  4: connectionsA,
  5: {
    type: 'photo',
    image: 'placeholders/tree.svg',
    question: 'Co je na obrázku?',
    options: ['Vánoční stromeček', 'Sněhulák', 'Dárek', 'Svíčka'],
  },
  6: {
    type: 'strands',
    theme: 'Na horách',
    words: ['SJEZDOVKA', 'LANOVKA', 'CHATA', 'BOUDA', 'VLEK', 'SVAH'],
    spangram: 'SJEZDOVKA',
  },
  7: {
    type: 'timeline',
    prompt: 'Seřaď svátky podle data',
    events: [
      { text: 'Mikuláš', date: '5. 12.' },
      { text: 'Lucie', date: '13. 12.' },
      { text: 'Štědrý den', date: '24. 12.' },
      { text: 'Silvestr', date: '31. 12.' },
      { text: 'Tři králové', date: '6. 1.' },
    ],
  },
  8: { type: 'wordle', word: 'ANDĚL' },
  9: {
    type: 'pinpoint',
    clues: ['Sáně', 'Severní pól', 'Elfové', 'Červený kabát', 'Sobi'],
    answer: 'Santa Claus',
    accept: ['santa', 'klaus', 'claus', 'deda mraz'],
  },
  10: {
    type: 'songless',
    deezerQuery: 'artist:"Mariah Carey" track:"All I Want for Christmas Is You"',
    title: 'All I Want for Christmas Is You',
    artist: 'Mariah Carey',
  },
  11: {
    type: 'photo',
    image: 'placeholders/snowman.svg',
    question: 'Kdo to je?',
    options: ['Sněhulák', 'Anděl', 'Čert', 'Mikuláš'],
  },
  12: connectionsB,
  13: {
    type: 'strands',
    theme: 'Pečeme cukroví',
    words: ['SKOŘICE', 'VANILKA', 'MOUKA', 'MÁSLO', 'VEJCE', 'CUKR'],
    spangram: 'VANILKA',
  },
  14: {
    type: 'timeline',
    prompt: 'Seřaď vynálezy od nejstaršího',
    events: [
      { text: 'Knihtisk', date: '1450' },
      { text: 'Parní stroj', date: '1712' },
      { text: 'Telefon', date: '1876' },
      { text: 'Internet', date: '1983' },
      { text: 'Smartphone', date: '2007' },
    ],
  },
  15: { type: 'wordle', word: 'SVÍČKA' },
  16: {
    type: 'pinpoint',
    clues: ['Vločka', 'Jinovatka', 'Rampouch', 'Kluziště', 'Ledová královna'],
    answer: 'Led a mráz',
    accept: ['led', 'mraz', 'zima', 'zmrz'],
  },
  17: {
    type: 'songless',
    deezerQuery: 'artist:"Václav Neckář" track:"Půlnoční"',
    title: 'Půlnoční',
    artist: 'Václav Neckář',
  },
  18: connectionsA,
  19: {
    type: 'photo',
    image: 'placeholders/gift.svg',
    question: 'Co se skrývá pod stromečkem?',
    options: ['Dárek', 'Kapr', 'Sáňky', 'Lyže'],
  },
  20: {
    type: 'strands',
    theme: 'Zvířata v zimě',
    words: ['JEZEVEC', 'VEVERKA', 'SÝKORA', 'LIŠKA', 'ZAJÍC', 'SRNA'],
  },
  21: { type: 'wordle', word: 'VLOČKA' },
  22: connectionsB,
  23: {
    type: 'songless',
    deezerQuery: 'artist:"Michael Bublé" track:"It\'s Beginning to Look a Lot Like Christmas"',
    title: "It's Beginning to Look a Lot Like Christmas",
    artist: 'Michael Bublé',
  },
  24: {
    type: 'tajenka',
    rows: [
      { clue: 'Jehličnatý strom', answer: 'JEDLE', secretIndex: 3 },
      { clue: 'Co najdeš pod stromečkem', answer: 'DÁREK', secretIndex: 1 },
      { clue: 'Bílá zimní peřina', answer: 'SNÍH', secretIndex: 0 },
      { clue: 'Ryba na Štědrý den', answer: 'KAPR', secretIndex: 0 },
      { clue: 'Sladké pletené pečivo', answer: 'VÁNOČKA', secretIndex: 6 },
    ],
    message: 'Tady bude finální vzkaz ♥',
  },
}

export const gameInfo: Record<Game['type'], { name: string; how: string }> = {
  wordle: { name: 'Slovíčko', how: 'Uhádni slovo na 6 pokusů. Zelená = správné místo, zlatá = písmeno je jinde ve slově.' },
  connections: { name: 'Spojovačka', how: 'Najdi 4 skupiny po 4 věcech, které mají něco společného. Máš 4 chyby.' },
  strands: { name: 'Písmenkovka', how: 'Najdi v mřížce slova na dané téma. Táhni prstem přes sousední písmena.' },
  pinpoint: { name: 'Co je spojuje?', how: 'Postupně se odkrývá 5 nápověd. Uhádni, co mají společného – čím dřív, tím líp.' },
  songless: { name: 'Písnička', how: 'Poznáš písničku podle úryvku? Každý pokus nebo přeskočení úryvek prodlouží.' },
  photo: { name: 'Rozmazaná fotka', how: 'Fotka se každým špatným tipem zaostří. Uhodneš ji co nejdřív?' },
  timeline: { name: 'Časová osa', how: 'Seřaď události od nejstarší po nejnovější. Přetahuj je za úchyt.' },
  tajenka: { name: 'Tajenka', how: 'Vyplň slova podle nápověd. Zvýrazněná písmena dají dohromady tajenku.' },
}
