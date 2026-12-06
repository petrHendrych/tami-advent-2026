# December advent – my way

A private advent calendar: 24 scratch-off doors, each with a mini game.

## Privacy

All personal content (notes, puzzles, songs, photos) is encrypted with AES-256-GCM.
The repo and the website only contain the encrypted files (`public/vault/`, `vault-source.bin`).
The page decrypts them in the browser with the key from the link:

    https://petrhendrych.github.io/tami-advent-2026/?key=<64-char hex key>

The key is remembered on that device, so later visits work without it.

## Editing content

The editable sources live in `private/` (git-ignored):
`private/days.ts` (door notes), `private/schedule.ts` (games), `private/photos/`.

```bash
echo <key> > private/key.txt   # once, on a fresh checkout
npm run unseal                 # restore private/ from vault-source.bin
# …edit files in private/…
npm run seal                   # re-encrypt into public/vault + vault-source.bin, then commit
```
