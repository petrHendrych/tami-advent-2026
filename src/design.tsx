import { CandyCane, Gift, Snowflake, Sparkles, Star, TreePine, type LucideIcon } from 'lucide-react'

const icons: LucideIcon[] = [Sparkles, TreePine, Snowflake, Gift, Star, CandyCane]

// Hand-picked so neighbours on a 3, 4 and 6 column grid don't look too regular.
const tones = 'gr ggrg rrggrg grggr rgrg grr'.replace(/ /g, '')

export type Tone = 'green' | 'red'

export function dayTone(day: number): Tone {
  return tones[(day - 1) % tones.length] === 'r' ? 'red' : 'green'
}

export function DayIcon({ day, size = 24 }: { day: number; size?: number }) {
  const Icon = icons[(day - 1) % icons.length]
  return <Icon size={size} strokeWidth={1.25} aria-hidden />
}

export const pad = (day: number) => String(day).padStart(2, '0')
