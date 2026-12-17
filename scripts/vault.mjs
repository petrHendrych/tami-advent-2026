// Encrypts the personal content so the public repo and website only hold unreadable data.
//
//   npm run seal     private/  →  public/vault/* (read by the website) + vault-source.bin (backup of private/)
//   npm run unseal   vault-source.bin  →  private/  (restore the editable sources, e.g. on a new machine)
//
// The key is the 64-character hex token from Tami's link (…?key=<token>). It is read from
// private/key.txt or the ADVENT_KEY environment variable. AES-256-GCM, file format: iv(12) | ciphertext | tag(16).

import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { boardWords, buildBoard } from './strands.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const PRIVATE = join(root, 'private')
const VAULT = join(root, 'public', 'vault')
const SOURCE = join(root, 'vault-source.bin')
// Which vault-source.bin the files in private/ were restored from (or last sealed into).
const BASE = join(PRIVATE, '.base')
const NOT_BACKED_UP = new Set(['key.txt', '.base'])

const hashOf = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')

function readKey() {
  const file = join(PRIVATE, 'key.txt')
  const hex = (process.env.ADVENT_KEY ?? (existsSync(file) ? readFileSync(file, 'utf8') : '')).trim()
  if (!/^[0-9a-f]{64}$/i.test(hex)) {
    console.error('Missing key: put the 64-char hex token into private/key.txt or ADVENT_KEY.')
    process.exit(1)
  }
  return Buffer.from(hex, 'hex')
}

const encrypt = (key, data) => {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key, iv)
  return Buffer.concat([iv, c.update(data), c.final(), c.getAuthTag()])
}

const decrypt = (key, blob) => {
  const d = createDecipheriv('aes-256-gcm', key, blob.subarray(0, 12))
  d.setAuthTag(blob.subarray(blob.length - 16))
  return Buffer.concat([d.update(blob.subarray(12, blob.length - 16)), d.final()])
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })

async function seal() {
  const key = readKey()

  // Refuse to seal private/ files that are older than the committed content: sealing them would
  // silently undo changes made elsewhere (another computer or session). Unseal first, then edit.
  if (existsSync(SOURCE) && !process.argv.includes('--force')) {
    const base = existsSync(BASE) ? readFileSync(BASE, 'utf8').trim() : ''
    if (base !== hashOf(SOURCE)) {
      console.error(
        'private/ is not based on the current vault-source.bin (it was changed elsewhere, e.g. after git pull).\n' +
          'Sealing now would undo those changes. Save your edits, run `npm run unseal`, redo them, then seal.\n' +
          '(Use `npm run seal -- --force` only if you are sure.)',
      )
      process.exit(1)
    }
  }
  const { days } = await import(pathToFileURL(join(PRIVATE, 'days.ts')).href)
  const { schedule } = await import(pathToFileURL(join(PRIVATE, 'schedule.ts')).href)
  if (days.length !== 24) throw new Error(`Expected 24 days, got ${days.length}`)

  // Word Hunt boards are built here once, so they are the same on every device and the
  // list of other English words on the board (for hints) doesn't have to ship a dictionary.
  for (const [day, game] of Object.entries(schedule)) {
    if (game.type !== 'strands') continue
    game.board = buildBoard(game.words, game.spangram, Number(day))
    game.extraWords = boardWords(game.board)
  }

  rmSync(VAULT, { recursive: true, force: true })
  mkdirSync(VAULT, { recursive: true })
  writeFileSync(join(VAULT, 'data.bin'), encrypt(key, Buffer.from(JSON.stringify({ days, schedule }))))

  // Photos: every photo game's image is encrypted on its own, named only by its position.
  const photos = Object.values(schedule).filter((g) => g.type === 'photo')
  photos.forEach((g, i) => {
    writeFileSync(join(VAULT, `p${i}.bin`), encrypt(key, readFileSync(join(PRIVATE, g.image))))
  })

  // Backup of every editable source file (the key itself excluded).
  const files = Object.fromEntries(
    walk(PRIVATE)
      .filter((p) => !NOT_BACKED_UP.has(relative(PRIVATE, p)))
      .map((p) => [relative(PRIVATE, p), readFileSync(p).toString('base64')]),
  )
  writeFileSync(SOURCE, encrypt(key, Buffer.from(JSON.stringify(files))))
  writeFileSync(BASE, hashOf(SOURCE))
  console.log(`Sealed ${days.length} days, ${Object.keys(schedule).length} games, ${photos.length} photos.`)
}

function unseal() {
  const key = readKey()
  const files = JSON.parse(decrypt(key, readFileSync(SOURCE)).toString())
  for (const [path, b64] of Object.entries(files)) {
    const out = join(PRIVATE, path)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, Buffer.from(b64, 'base64'))
  }
  writeFileSync(BASE, hashOf(SOURCE))
  console.log(`Restored ${Object.keys(files).length} files into private/.`)
}

const cmd = process.argv[2]
if (cmd === 'seal') await seal()
else if (cmd === 'unseal') unseal()
else console.error('Usage: node scripts/vault.mjs seal|unseal')
