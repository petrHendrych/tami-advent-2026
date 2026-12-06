import { useEffect, useRef } from 'react'

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number; alpha: number }

/** Subtle falling snow drawn on a fixed full-screen canvas. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let flakes: Flake[] = []
    let raf = 0
    let last = performance.now()

    const make = (anywhere: boolean): Flake => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -5,
      r: 0.6 + Math.random() * 1.6,
      speed: 8 + Math.random() * 22,
      drift: 6 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.55,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(90, (w * h) / 9000))
      flakes = Array.from({ length: count }, () => make(true))
    }

    const draw = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        if (!reduced) {
          f.y += f.speed * dt
          f.phase += dt * 0.6
          if (f.y > h + 5) Object.assign(f, make(false))
        }
        const x = f.x + Math.sin(f.phase) * f.drift
        ctx.globalAlpha = f.alpha
        ctx.beginPath()
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = '#f3ead6'
        ctx.fill()
      }
      if (!reduced) raf = requestAnimationFrame(draw)
    }

    resize()
    raf = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="snow" aria-hidden />
}
