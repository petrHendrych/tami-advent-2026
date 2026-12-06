// ─────────────────────────────────────────────────────────────
// All texts of the calendar live here. Edit freely.
// ─────────────────────────────────────────────────────────────

export const YEAR = 2026

export const site = {
  brand: "Tami's Advent",
  eyebrow: '24 doors · 24 little delights',
  titleLine1: 'A little December',
  titleLine2: 'magic.',
  subtitle: 'Slow down. Get cozy. Find a little joy behind every door.',
  subtitle2: 'One surprise, every day until Christmas.',
  datePill: 'December 1 – 24',
  gridCaption: 'A little anticipation is part of the magic',
  progress: (opened: number) => `${opened} / 24 unwrapped`,
  month: 'December',
  date: (day: number) => `December ${day}`,
  today: 'Today',
  scratchHint: 'Scratch the card to reveal it',
  lockedToast: (day: number) => `Not yet! Door ${day} opens on December ${day}.`,
  close: 'Close',
  footer: 'Made with love ♥',
}

export type DayContent = {
  title: string
  text: string
}

// One entry per day, index 0 = December 1. DRAFTS – edit freely.
// Careful not to give away the answer of that day's game.
export const days: DayContent[] = [
  { title: 'Let the countdown begin', text: '24 little doors, 24 little reasons to smile until Christmas. Today starts easy: one word, six tries.' },
  { title: 'Something smells like Christmas', text: 'Today’s clues start tricky and get easier. Guess early so you can brag about it.' },
  { title: 'Our little world', text: 'Today’s puzzle is made only of us. Plants, trips, concerts and one very specific kebab. You should be unbeatable here.' },
  { title: 'Press play', text: 'A song we know, a tiny clip. How fast can you name it?' },
  { title: 'Road trip memories', text: 'Some of my favourite moments with you happened in a car. Can you guess which drive this was?' },
  { title: 'December in the city', text: 'Lights, punch and cold fingers. Find the words hidden in the grid.' },
  { title: 'Volume up', text: 'Another song for us. Listen closely, it’s a beautiful one.' },
  { title: 'One more word', text: 'Six tries, one word. You’ve done this before, time to show off.' },
  { title: 'Think it through', text: 'Five clues, one thing in common. Don’t overthink it.' },
  { title: 'Turn back time', text: 'Christmas classics, but in the right order. Oldest first.' },
  { title: 'Summer in December', text: 'A little sunshine for a cold day. Do you remember where we were?' },
  { title: 'Dance break', text: 'A song that makes you move. Can you get it from the first second?' },
  { title: 'Take me back', text: 'Sea, sun and something to eat. Find the words from a holiday I’d repeat any time.' },
  { title: 'Firsts', text: 'Every tradition started somewhere. Put them in order.' },
  { title: 'Halfway there', text: 'Fifteen doors down. Another word for you to crack.' },
  { title: 'Little things', text: 'Five clues again. The fewer you need, the better.' },
  { title: 'Our song', text: 'You know this one. Probably after the very first note.' },
  { title: 'Christmas mix', text: 'Four groups, sixteen things. Careful, some of them are tricky.' },
  { title: 'Under the lights', text: 'One of my favourite winter evenings with you. Do you remember where?' },
  { title: 'Cozy season', text: 'Blanket weather. Find the words that feel like a perfect evening with you.' },
  { title: 'Almost there', text: 'The last word of the season. Make it count.' },
  { title: 'Christmas at home', text: 'Traditions, food and fairy tales. A very Czech Christmas puzzle.' },
  { title: 'The last song', text: 'One more tune before Christmas. Make it a good guess.' },
  { title: 'Merry Christmas, Tami', text: 'The last door. Solve the final puzzle, the secret word is for you. ♥' },
]
