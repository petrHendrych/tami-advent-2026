// ─────────────────────────────────────────────────────────────
// All texts of the calendar live here. Edit freely.
// ─────────────────────────────────────────────────────────────

export const YEAR = 2026

export const site = {
  eyebrow: '24 doors · 24 little delights',
  titleLine1: 'December advent',
  titleLine2: 'my way',
  subtitle: 'Clear your head between tests. Find a little joy behind every door.',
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
