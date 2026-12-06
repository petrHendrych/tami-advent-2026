import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { GameProps, PhotoGame } from './types'
import { seededRandom, shuffle } from './util'

/** Pixel block size as a share of the image width, from blurriest to sharp. */
const LEVELS = [1 / 9, 1 / 16, 1 / 30, 1 / 60, 0]

export const assetUrl = (path: string) => (/^((https?:)?\/\/|blob:|data:)/.test(path) ? path : import.meta.env.BASE_URL + path)

export function PhotoReveal({ game, day, onFinish }: GameProps<PhotoGame>) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [failed, setFailed] = useState(false)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const options = useMemo(() => shuffle(game.options, seededRandom(day * 31)), [game.options, day])
  const correct = game.options[0]
  const over = won || wrong.length >= game.options.length - 1
  const level = over ? LEVELS.length - 1 : Math.min(wrong.length, LEVELS.length - 1)

  useEffect(() => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => setImg(image)
    image.onerror = () => setFailed(true)
    image.src = assetUrl(game.image)
  }, [game.image])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !img) return
    const w = 720
    const h = Math.round((w * (img.naturalHeight || 3)) / (img.naturalWidth || 4))
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!
    const block = LEVELS[level] * w
    if (!block) {
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(img, 0, 0, w, h)
      return
    }
    const sw = Math.max(1, Math.round(w / block))
    const sh = Math.max(1, Math.round(h / block))
    const tmp = document.createElement('canvas')
    tmp.width = sw
    tmp.height = sh
    tmp.getContext('2d')!.drawImage(img, 0, 0, sw, sh)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(tmp, 0, 0, sw, sh, 0, 0, w, h)
  }, [img, level])

  const pick = (opt: string) => {
    if (over || wrong.includes(opt)) return
    if (opt === correct) {
      setWon(true)
      onFinish({ won: true, detail: wrong.length ? `Got it on try ${wrong.length + 1}` : 'First try!' })
    } else {
      const next = [...wrong, opt]
      setWrong(next)
      navigator.vibrate?.(40)
      if (next.length >= game.options.length - 1) onFinish({ won: false, detail: `Answer: ${correct}` })
    }
  }

  return (
    <div className="photo">
      <motion.div className="photo__frame" key={level} initial={{ filter: 'blur(6px)' }} animate={{ filter: 'blur(0px)' }}>
        {failed ? <p className="photo__error">Couldn't load the photo</p> : <canvas ref={canvasRef} />}
      </motion.div>

      <p className="photo__question">{game.question}</p>

      <div className="photo__options">
        {options.map((opt) => {
          const isWrong = wrong.includes(opt)
          const isRight = over && opt === correct
          return (
            <motion.button
              key={opt}
              type="button"
              className={`option ${isWrong ? 'option--wrong' : ''} ${isRight ? 'option--right' : ''}`}
              onClick={() => pick(opt)}
              disabled={over || isWrong}
              whileTap={{ scale: 0.96 }}
              animate={isWrong ? { x: [0, -6, 6, -3, 3, 0] } : undefined}
            >
              {opt}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
