import { useRef, useEffect, useCallback, useState } from 'react'
import { HandData } from '../../App'

interface FirefliesProps {
  handData: HandData
}

interface Firefly {
  x: number
  y: number
  vx: number
  vy: number
  brightness: number
  phase: number
  size: number
  captured: boolean
}

export function Fireflies({ handData }: FirefliesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const firefliesRef = useRef<Firefly[]>([])
  const animationRef = useRef<number>()
  const [captured, setCaptured] = useState(0)
  const jarRef = useRef<Firefly[]>([])

  const createFirefly = useCallback((width: number, height: number): Firefly => ({
    x: Math.random() * width,
    y: Math.random() * height * 0.7 + height * 0.1,
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
    brightness: Math.random(),
    phase: Math.random() * Math.PI * 2,
    size: Math.random() * 3 + 2,
    captured: false,
  }), [])

  const animate = useCallback((time: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()

    // Dark night sky
    ctx.fillStyle = '#0a0a15'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Stars
    for (let i = 0; i < 50; i++) {
      const x = (i * 137.5) % rect.width
      const y = (i * 73.7) % (rect.height * 0.4)
      const twinkle = Math.sin(time * 0.002 + i) * 0.3 + 0.7

      ctx.beginPath()
      ctx.arc(x, y, 1, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.5})`
      ctx.fill()
    }

    // Ground silhouette
    ctx.fillStyle = '#0a0a0a'
    ctx.beginPath()
    ctx.moveTo(0, rect.height)
    ctx.lineTo(0, rect.height * 0.85)
    for (let x = 0; x <= rect.width; x += 20) {
      const y = rect.height * 0.85 + Math.sin(x * 0.02) * 20
      ctx.lineTo(x, y)
    }
    ctx.lineTo(rect.width, rect.height)
    ctx.fill()

    // Update and draw fireflies
    firefliesRef.current.forEach((fly, index) => {
      if (fly.captured) return

      // Gentle wandering
      fly.vx += (Math.random() - 0.5) * 0.02
      fly.vy += (Math.random() - 0.5) * 0.02

      // Speed limit
      const speed = Math.sqrt(fly.vx * fly.vx + fly.vy * fly.vy)
      if (speed > 1) {
        fly.vx /= speed
        fly.vy /= speed
      }

      fly.x += fly.vx
      fly.y += fly.vy

      // Avoid hand if open (scare them)
      if (handData.screenPos && handData.state.isOpen) {
        const dx = fly.x - handData.screenPos.x
        const dy = fly.y - handData.screenPos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 100) {
          fly.vx += dx * 0.02
          fly.vy += dy * 0.02
        }
      }

      // Capture with closed hand (gentle)
      if (handData.screenPos && handData.state.gesture === 'closed') {
        const dx = fly.x - handData.screenPos.x
        const dy = fly.y - handData.screenPos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 40) {
          fly.captured = true
          jarRef.current.push({ ...fly })
          setCaptured(c => c + 1)
        }
      }

      // Bounds
      if (fly.x < 0) fly.x = rect.width
      if (fly.x > rect.width) fly.x = 0
      if (fly.y < rect.height * 0.1) fly.vy += 0.05
      if (fly.y > rect.height * 0.8) fly.vy -= 0.05

      // Pulsing glow
      fly.brightness = (Math.sin(time * 0.003 + fly.phase) + 1) / 2

      // Draw glow
      const glow = ctx.createRadialGradient(fly.x, fly.y, 0, fly.x, fly.y, fly.size * 8)
      glow.addColorStop(0, `rgba(255, 255, 150, ${fly.brightness * 0.8})`)
      glow.addColorStop(0.3, `rgba(200, 255, 100, ${fly.brightness * 0.4})`)
      glow.addColorStop(1, 'rgba(200, 255, 100, 0)')

      ctx.fillStyle = glow
      ctx.fillRect(fly.x - fly.size * 8, fly.y - fly.size * 8, fly.size * 16, fly.size * 16)

      // Draw body
      ctx.beginPath()
      ctx.arc(fly.x, fly.y, fly.size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 200, ${fly.brightness})`
      ctx.fill()
    })

    // Draw jar with captured fireflies
    if (jarRef.current.length > 0) {
      const jarX = rect.width - 60
      const jarY = rect.height - 100

      // Jar
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(jarX - 25, jarY - 50)
      ctx.lineTo(jarX - 30, jarY + 40)
      ctx.lineTo(jarX + 30, jarY + 40)
      ctx.lineTo(jarX + 25, jarY - 50)
      ctx.stroke()

      // Fireflies in jar
      jarRef.current.forEach((fly, i) => {
        const angle = time * 0.002 + i
        const fx = jarX + Math.cos(angle) * 15
        const fy = jarY + Math.sin(angle * 0.7) * 25
        const b = (Math.sin(time * 0.003 + i * 2) + 1) / 2

        const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 10)
        glow.addColorStop(0, `rgba(255, 255, 150, ${b * 0.6})`)
        glow.addColorStop(1, 'rgba(255, 255, 150, 0)')
        ctx.fillStyle = glow
        ctx.fillRect(fx - 10, fy - 10, 20, 20)
      })
    }

    animationRef.current = requestAnimationFrame(animate)
  }, [handData])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1

    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)

    firefliesRef.current = Array.from({ length: 25 }, () => createFirefly(rect.width, rect.height))
    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [createFirefly, animate])

  return (
    <div className="w-full h-full relative overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none"
      />

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
                      px-6 py-2 rounded-full bg-sumi-400/80 backdrop-blur-md
                      border border-sumi-300/30 text-washi-200 text-xs tracking-wide">
        {captured} fireflies captured (close hand gently)
      </div>
    </div>
  )
}
