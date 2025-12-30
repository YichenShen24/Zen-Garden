import { useRef, useEffect, useCallback, useState } from 'react'
import { HandData } from '../../App'

interface KoiPondProps {
  handData: HandData
}

interface Koi {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  tailPhase: number
}

interface Ripple {
  x: number
  y: number
  radius: number
  opacity: number
}

const KOI_COLORS = ['#E85D04', '#F48C06', '#FAA307', '#DC2F02', '#FFBA08']

export function KoiPond({ handData }: KoiPondProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const koisRef = useRef<Koi[]>([])
  const ripplesRef = useRef<Ripple[]>([])
  const animationRef = useRef<number>()
  const lastTouchRef = useRef<{ x: number; y: number } | null>(null)

  const createKoi = useCallback((width: number, height: number): Koi => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 1,
    vy: (Math.random() - 0.5) * 1,
    size: Math.random() * 20 + 25,
    color: KOI_COLORS[Math.floor(Math.random() * KOI_COLORS.length)],
    tailPhase: Math.random() * Math.PI * 2,
  }), [])

  const addRipple = useCallback((x: number, y: number) => {
    ripplesRef.current.push({ x, y, radius: 5, opacity: 0.6 })
  }, [])

  const drawKoi = useCallback((ctx: CanvasRenderingContext2D, koi: Koi, time: number) => {
    const angle = Math.atan2(koi.vy, koi.vx)
    const tailWag = Math.sin(time * 0.01 + koi.tailPhase) * 0.3

    ctx.save()
    ctx.translate(koi.x, koi.y)
    ctx.rotate(angle)

    // Body
    ctx.beginPath()
    ctx.ellipse(0, 0, koi.size, koi.size * 0.4, 0, 0, Math.PI * 2)
    ctx.fillStyle = koi.color
    ctx.fill()

    // White patches
    ctx.beginPath()
    ctx.ellipse(-koi.size * 0.2, -koi.size * 0.1, koi.size * 0.3, koi.size * 0.2, 0.3, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
    ctx.fill()

    // Tail
    ctx.save()
    ctx.translate(-koi.size, 0)
    ctx.rotate(tailWag)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(-koi.size * 0.5, -koi.size * 0.3)
    ctx.lineTo(-koi.size * 0.5, koi.size * 0.3)
    ctx.closePath()
    ctx.fillStyle = koi.color
    ctx.fill()
    ctx.restore()

    // Eye
    ctx.beginPath()
    ctx.arc(koi.size * 0.5, -koi.size * 0.1, koi.size * 0.08, 0, Math.PI * 2)
    ctx.fillStyle = '#1a1a1a'
    ctx.fill()

    ctx.restore()
  }, [])

  const animate = useCallback((time: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()

    // Clear with water color
    ctx.fillStyle = '#4A6741'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw ripples
    ripplesRef.current = ripplesRef.current.filter(ripple => {
      ripple.radius += 2
      ripple.opacity -= 0.01

      if (ripple.opacity <= 0) return false

      ctx.beginPath()
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(255, 255, 255, ${ripple.opacity})`
      ctx.lineWidth = 2
      ctx.stroke()

      return true
    })

    // Update and draw koi
    koisRef.current.forEach(koi => {
      // Avoid hand/touch
      if (handData.screenPos) {
        const dx = koi.x - handData.screenPos.x
        const dy = koi.y - handData.screenPos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 100) {
          koi.vx += dx * 0.01
          koi.vy += dy * 0.01
        }
      }

      // Wander behavior
      koi.vx += (Math.random() - 0.5) * 0.1
      koi.vy += (Math.random() - 0.5) * 0.1

      // Speed limit
      const speed = Math.sqrt(koi.vx * koi.vx + koi.vy * koi.vy)
      if (speed > 2) {
        koi.vx = (koi.vx / speed) * 2
        koi.vy = (koi.vy / speed) * 2
      }

      koi.x += koi.vx
      koi.y += koi.vy

      // Bounce off edges
      if (koi.x < 50) koi.vx += 0.2
      if (koi.x > rect.width - 50) koi.vx -= 0.2
      if (koi.y < 50) koi.vy += 0.2
      if (koi.y > rect.height - 50) koi.vy -= 0.2

      drawKoi(ctx, koi, time)
    })

    animationRef.current = requestAnimationFrame(animate)
  }, [handData.screenPos, drawKoi])

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()

    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)

    // Initialize koi
    if (koisRef.current.length === 0) {
      koisRef.current = Array.from({ length: 8 }, () => createKoi(rect.width, rect.height))
    }
  }, [createKoi])

  useEffect(() => {
    setupCanvas()
    animationRef.current = requestAnimationFrame(animate)

    window.addEventListener('resize', setupCanvas)
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
      window.removeEventListener('resize', setupCanvas)
    }
  }, [setupCanvas, animate])

  // Hand ripples
  useEffect(() => {
    if (handData.screenPos && handData.state.isDetected) {
      const now = Date.now()
      if (!lastTouchRef.current || now % 200 < 50) {
        addRipple(handData.screenPos.x, handData.screenPos.y)
      }
    }
  }, [handData.screenPos, handData.state.isDetected, addRipple])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (rect) {
      addRipple(e.clientX - rect.left, e.clientY - rect.top)
    }
  }, [addRipple])

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#3D5A3D]">
      {/* Lily pads */}
      <div className="absolute top-1/4 left-1/4 w-20 h-16 bg-[#5A7A4A] rounded-full opacity-60" />
      <div className="absolute bottom-1/3 right-1/4 w-24 h-18 bg-[#4A6A3A] rounded-full opacity-50" />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none cursor-pointer"
        onPointerDown={handlePointerDown}
        onPointerMove={(e) => e.pointerType === 'touch' && handlePointerDown(e)}
      />

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
                      px-6 py-2 rounded-full bg-washi-50/80 backdrop-blur-md
                      border border-koke-200/30 text-sumi-200 text-xs tracking-wide">
        Touch the water to create ripples
      </div>
    </div>
  )
}
