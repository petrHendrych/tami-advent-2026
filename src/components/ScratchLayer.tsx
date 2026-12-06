import { useEffect, useRef, useState } from 'react'
import { pad } from '../design'

type Props = {
  day: number
  enabled: boolean
  onRevealed: () => void
}

const REVEAL_AT = 0.5 // share of the surface that must be scratched

/** Gold foil canvas that the user scratches away with finger or mouse. */
export function ScratchLayer({ day, enabled, onRevealed }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [done, setDone] = useState(false)
  const doneRef = useRef(false)
  const revealedCb = useRef(onRevealed)
  revealedCb.current = onRevealed

  // Paint the foil.
  useEffect(() => {
    const canvas = ref.current!
    let cancelled = false

    const paint = () => {
      if (cancelled) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#b8934a')
      g.addColorStop(0.3, '#ecd49a')
      g.addColorStop(0.5, '#c9a45c')
      g.addColorStop(0.75, '#f1dca8')
      g.addColorStop(1, '#a98540')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      // Fine foil grain.
      for (let i = 0; i < (w * h) / 40; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(90,60,20,0.12)'
        ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1)
      }

      // Diagonal sheen lines.
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'
      ctx.lineWidth = 1
      for (let x = -h; x < w; x += 14) {
        ctx.beginPath()
        ctx.moveTo(x, h)
        ctx.lineTo(x + h, 0)
        ctx.stroke()
      }

      // Inner frame.
      ctx.strokeStyle = 'rgba(90,62,22,0.45)'
      ctx.lineWidth = 1
      ctx.strokeRect(12.5, 12.5, w - 25, h - 25)

      // Big number and caption.
      ctx.fillStyle = 'rgba(80,54,18,0.55)'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `500 ${Math.round(w * 0.36)}px "EB Garamond", serif`
      ctx.fillText(pad(day), w / 2, h * 0.44)
      ctx.font = `500 ${Math.max(11, Math.round(w * 0.035))}px Jost, sans-serif`
      ctx.letterSpacing = '4px'
      ctx.fillText('✦  SCRATCH ME  ✦', w / 2, h * 0.7)
    }

    document.fonts.ready.then(paint)
    return () => {
      cancelled = true
    }
  }, [day])

  // Scratching.
  useEffect(() => {
    if (!enabled) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    let drawing = false
    let lastCheck = 0

    const toCanvas = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      return {
        x: ((e.clientX - r.left) / r.width) * canvas.width,
        y: ((e.clientY - r.top) / r.height) * canvas.height,
      }
    }

    const scratchedShare = () => {
      const { width, height } = canvas
      const data = ctx.getImageData(0, 0, width, height).data
      const step = 12
      let clear = 0
      let total = 0
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          total++
          if (data[(y * width + x) * 4 + 3] < 40) clear++
        }
      }
      return clear / total
    }

    const check = (force = false) => {
      const now = performance.now()
      if (!force && now - lastCheck < 120) return
      lastCheck = now
      if (!doneRef.current && scratchedShare() >= REVEAL_AT) {
        doneRef.current = true
        setDone(true)
        navigator.vibrate?.([20, 40, 20])
        revealedCb.current()
      }
    }

    const brush = () => (canvas.width / canvas.clientWidth) * Math.max(26, canvas.clientWidth * 0.1)

    type Pt = { x: number; y: number }
    // The stroke is drawn as quadratic curves through the midpoints between pointer samples,
    // so fast moves give one smooth line instead of straight pieces with visible round joints.
    let prev: Pt | null = null
    let mid: Pt | null = null
    let queue: Pt[] = []
    let frame = 0

    const erase = (draw: (c: CanvasRenderingContext2D) => void) => {
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = 'destination-out'
      // Opaque, so every stroke removes the foil completely (a translucent one left darker overlaps).
      ctx.strokeStyle = '#000'
      ctx.globalAlpha = 1
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = brush()
      ctx.beginPath()
      draw(ctx)
      ctx.stroke()
      ctx.restore()
    }

    const flush = () => {
      frame = 0
      if (!queue.length || !prev || !mid) return
      const pts = queue
      queue = []
      erase((c) => {
        c.moveTo(mid!.x, mid!.y)
        for (const p of pts) {
          const m = { x: (prev!.x + p.x) / 2, y: (prev!.y + p.y) / 2 }
          c.quadraticCurveTo(prev!.x, prev!.y, m.x, m.y)
          prev = p
          mid = m
        }
      })
      check()
    }

    const down = (e: PointerEvent) => {
      if (doneRef.current) return
      drawing = true
      canvas.setPointerCapture(e.pointerId)
      prev = mid = toCanvas(e)
      erase((c) => {
        c.moveTo(prev!.x, prev!.y)
        c.lineTo(prev!.x + 0.01, prev!.y)
      })
    }
    const move = (e: PointerEvent) => {
      if (!drawing || doneRef.current) return
      // Coalesced events hold every finger position since the last frame, not just the latest.
      const events = e.getCoalescedEvents?.() ?? []
      for (const ev of events.length ? events : [e]) {
        const p = toCanvas(ev)
        const last = queue[queue.length - 1] ?? prev!
        if (Math.hypot(p.x - last.x, p.y - last.y) > 1) queue.push(p)
      }
      if (!frame) frame = requestAnimationFrame(flush)
    }
    const up = () => {
      if (!drawing) return
      drawing = false
      cancelAnimationFrame(frame)
      flush()
      // Finish the line to the last point.
      if (prev && mid && !doneRef.current) {
        erase((c) => {
          c.moveTo(mid!.x, mid!.y)
          c.lineTo(prev!.x, prev!.y)
        })
      }
      prev = mid = null
      check(true)
    }

    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      cancelAnimationFrame(frame)
    }
  }, [enabled])

  return <canvas ref={ref} className={`scratch${done ? ' scratch--done' : ''}`} aria-label="Scratch to reveal" />
}
