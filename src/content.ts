// ─────────────────────────────────────────────────────────────
// All texts of the calendar live here. Edit freely.
// ─────────────────────────────────────────────────────────────

export const YEAR = 2026

export const site = {
  brand: 'Tamin advent',
  eyebrow: '24 okének · 24 malých radostí',
  titleLine1: 'Trocha prosincové',
  titleLine2: 'magie.',
  subtitle: 'Zpomal, zachumlej se a každý den najdi za okénkem malou radost.',
  subtitle2: 'Jedno překvapení denně až do Štědrého dne.',
  datePill: '1. – 24. prosince',
  gridCaption: 'Těšení je půlka zábavy',
  progress: (opened: number) => `${opened} / 24 otevřeno`,
  month: 'Prosinec',
  date: (day: number) => `${day}. prosince`,
  today: 'Dnes',
  scratchHint: 'Setři kartičku prstem',
  lockedToast: (day: number) => `Ještě ne! Okénko ${day} se otevře ${day}. prosince.`,
  close: 'Zavřít',
  footer: 'S láskou ♥',
}

export type DayContent = {
  title: string
  text: string
}

// One entry per day, index 0 = December 1.
// Placeholder texts – replace with the real ones.
export const days: DayContent[] = Array.from({ length: 24 }, (_, i) => ({
  title: `Překvapení č. ${i + 1}`,
  text:
    i === 23
      ? 'Veselé Vánoce! Tohle je poslední okénko – sem přijde velký závěrečný vzkaz.'
      : 'Sem přijde text pro tento den – vzkaz, vzpomínka nebo malý plán na dnešek.',
}))
