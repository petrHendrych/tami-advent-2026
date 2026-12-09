// Loads the encrypted personal content (notes, puzzles, photos) with the key from the link.
// Without the right key the website holds nothing readable.

import type { DayContent } from './content'
import type { Game } from './games/types'

export type Vault = { days: DayContent[]; schedule: Record<number, Game> }

/** Filled once by unlock(); the calendar is only rendered after that. */
export const vault: Vault = { days: [], schedule: {} }

const STORAGE_KEY = 'tami-advent-2026:key'

const hexToBytes = (hex: string) => new Uint8Array(hex.match(/../g)!.map((b) => parseInt(b, 16)))

/** The random IV of the loaded data.bin – it changes with every `npm run seal`. */
let loadedIv = ''
const ivOf = (blob: Uint8Array) => Array.from(blob.slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('')

async function fetchDecrypted(key: CryptoKey, file: string) {
  const res = await fetch(`${import.meta.env.BASE_URL}vault/${file}`, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`Missing ${file}`)
  const blob = new Uint8Array(await res.arrayBuffer())
  if (file === 'data.bin') loadedIv = ivOf(blob)
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: blob.slice(0, 12) }, key, blob.slice(12))
}

/**
 * A home-screen app on iPhone is resumed rather than restarted, so it would keep showing the
 * content it loaded days ago. Whenever the page comes back to the foreground (and every 15 minutes
 * while open), check whether new content was published and, if so, reload to show it.
 */
export function watchForUpdates() {
  let lastCheck = Date.now()
  const check = async () => {
    if (document.visibilityState !== 'visible' || !loadedIv) return
    lastCheck = Date.now()
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}vault/data.bin`, { cache: 'no-store' })
      if (!res.ok) return
      const iv = ivOf(new Uint8Array(await res.arrayBuffer()))
      if (iv !== loadedIv) window.location.reload()
    } catch {
      // Offline – try again next time.
    }
  }
  document.addEventListener('visibilitychange', check)
  window.addEventListener('pageshow', check)
  window.setInterval(() => Date.now() - lastCheck > 15 * 60_000 && check(), 60_000)
}

export type UnlockResult = 'ok' | 'no-key' | 'wrong-key' | 'offline'

/** Reads the key from ?key=… (then remembers it on this device) or from an earlier visit. */
export async function unlock(): Promise<UnlockResult> {
  const url = new URL(window.location.href)
  const fromUrl = url.searchParams.get('key')?.trim().toLowerCase()
  const hex = fromUrl || localStorage.getItem(STORAGE_KEY)
  if (!hex) return 'no-key'
  if (!/^[0-9a-f]{64}$/.test(hex)) return 'wrong-key'

  try {
    const key = await crypto.subtle.importKey('raw', hexToBytes(hex), 'AES-GCM', false, ['decrypt'])
    const data = JSON.parse(new TextDecoder().decode(await fetchDecrypted(key, 'data.bin'))) as Vault

    // Photos are decrypted into in-memory images.
    const photos = Object.values(data.schedule).filter((g) => g.type === 'photo')
    await Promise.all(
      photos.map(async (g, i) => {
        g.image = URL.createObjectURL(new Blob([await fetchDecrypted(key, `p${i}.bin`)], { type: 'image/jpeg' }))
      }),
    )

    Object.assign(vault, data)
    localStorage.setItem(STORAGE_KEY, hex)
    // Keep the key in the address: "Add to Home Screen" installs the page as it is now, and on iPhone
    // the installed app has its own storage, so it must start from a link that carries the key.
    if (!fromUrl) {
      url.searchParams.set('key', hex)
      window.history.replaceState(null, '', url.pathname + url.search.replace(/=(?=&|$)/g, '') + url.hash)
    }
    return 'ok'
  } catch (e) {
    // A failed decryption means a wrong key; anything else is most likely the network.
    if (!(e instanceof DOMException && e.name === 'OperationError')) return 'offline'
    if (!fromUrl) localStorage.removeItem(STORAGE_KEY)
    return 'wrong-key'
  }
}
