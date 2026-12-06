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

// One entry per day, index 0 = December 1.
// Placeholder texts – replace with the real ones.
export const days: DayContent[] = Array.from({ length: 24 }, (_, i) => ({
  title: `Surprise #${i + 1}`,
  text:
    i === 23
      ? 'Merry Christmas! This is the last door – placeholder for the big finale message.'
      : 'Placeholder text for this day. A little note, a memory or a tiny plan for today will go here.',
}))
