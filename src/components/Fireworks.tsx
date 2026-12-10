import { useEffect, useRef } from 'react'

export type Burst = { id: string; x: number; y: number }

type Particle = { x: number; y: number; vx: number; vy: number; hue: number; size: number }
type LiveBurst = { start: number; particles: Particle[] }

const DURATION = 1500
const PARTICLES = 44
const GRAVITY = 260
const DRAG = 1.6

function makeBurst(x: number, y: number, start: number): LiveBurst {
  const baseHue = Math.random() * 360
  const particles: Particle[] = []
  for (let i = 0; i < PARTICLES; i++) {
    const angle = (i / PARTICLES) * Math.PI * 2 + Math.random() * 0.3
    const speed = 140 + Math.random() * 220
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      hue: baseHue + (Math.random() - 0.5) * 70,
      size: 2 + Math.random() * 2,
    })
  }
  return { start, particles }
}

/** Full-screen, click-through overlay. Each burst (by id) plays once at its screen position. */
export function Fireworks({ bursts }: { bursts: Burst[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const seen = useRef(new Set<string>())
  const live = useRef<LiveBurst[]>([])
  const frame = useRef(0)
  const lastTick = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const now = performance.now()
    const ids = new Set<string>()
    for (const b of bursts) {
      ids.add(b.id)
      if (seen.current.has(b.id)) continue
      seen.current.add(b.id)
      live.current.push(makeBurst(b.x, b.y, now))
    }
    for (const id of seen.current) if (!ids.has(id)) seen.current.delete(id)

    if (frame.current || live.current.length === 0) return

    const fit = () => {
      const dpr = window.devicePixelRatio || 1
      const w = Math.round(window.innerWidth * dpr)
      const h = Math.round(window.innerHeight * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const tick = (t: number) => {
      const dt = Math.min((t - lastTick.current) / 1000, 0.05)
      lastTick.current = t
      fit()
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      ctx.globalCompositeOperation = 'lighter'
      live.current = live.current.filter((b) => t - b.start < DURATION)
      const damp = Math.exp(-DRAG * dt)
      for (const b of live.current) {
        const p = Math.max(0, (t - b.start) / DURATION)
        const alpha = 1 - p * p
        for (const s of b.particles) {
          s.vx *= damp
          s.vy = s.vy * damp + GRAVITY * dt
          s.x += s.vx * dt
          s.y += s.vy * dt
          ctx.fillStyle = `hsla(${s.hue}, 100%, ${60 + 25 * (1 - p)}%, ${alpha})`
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.size * (1 - p * 0.5), 0, Math.PI * 2)
          ctx.fill()
        }
      }
      frame.current = live.current.length ? requestAnimationFrame(tick) : 0
    }

    lastTick.current = now
    frame.current = requestAnimationFrame(tick)
  }, [bursts])

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      frame.current = 0
    },
    [],
  )

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 15 }}
    />
  )
}
