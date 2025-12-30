import { useRef, useEffect, useCallback, useState } from 'react'
import { HandData } from '../../App'

interface PetalRainProps {
  handData: HandData
}

interface Petal {
  x: number
  y: number
  size: number
  rotation: number
  rotationSpeed: number
  fallSpeed: number
  swaySpeed: number
  swayAmount: number
  opacity: number
  color: string
}

const PETAL_COLORS = [
  '#F5E6E8', // Light sakura
  '#E8CED2', // Medium sakura
  '#FFE4E6', // Soft pink
  '#FDF2F8', // Pale rose
]

export function PetalRain({ handData }: PetalRainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const petalsRef = useRef<Petal[]>([])
  const animationRef = useRef<number>()
  const windRef = useRef({ x: 0, y: 0 })
  const [collected, setCollected] = useState(0)

  const createPetal = useCallback((width: number, height: number): Petal => ({
    x: Math.random() * width,
    y: -20 - Math.random() * 100,
    size: Math.random() * 12 + 8,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 2,
    fallSpeed: Math.random() * 1 + 0.5,
    swaySpeed: Math.random() * 0.02 + 0.01,
    swayAmount: Math.random() * 30 + 20,
    opacity: Math.random() * 0.4 + 0.6,
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
  }), [])

  const drawPetal = useCallback((ctx: CanvasRenderingContext2D, petal: Petal) => {
    ctx.save()
    ctx.translate(petal.x, petal.y)
    ctx.rotate((petal.rotation * Math.PI) / 180)
    ctx.globalAlpha = petal.opacity

    // Draw petal shape (organic ellipse)
    ctx.beginPath()
    ctx.ellipse(0, 0, petal.size, petal.size * 0.6, 0, 0, Math.PI * 2)
    ctx.fillStyle = petal.color
    ctx.fill()

    // Add subtle gradient
    const gradient = ctx.createRadialGradient(
      -petal.size * 0.3, -petal.size * 0.2, 0,
      0, 0, petal.size
    )
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)')
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = gradient
    ctx.fill()

    ctx.restore()
  }, [])

  const animate = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Update and draw petals
    petalsRef.current.forEach((petal, index) => {
      // Apply wind
      petal.x += windRef.current.x * 0.5
      petal.y += windRef.current.y * 0.2

      // Natural falling motion
      petal.y += petal.fallSpeed
      petal.x += Math.sin(petal.y * petal.swaySpeed) * petal.swayAmount * 0.02
      petal.rotation += petal.rotationSpeed

      // Collect petals that reach bottom
      if (petal.y > rect.height + 20) {
        petalsRef.current[index] = createPetal(rect.width, rect.height)
      }

      drawPetal(ctx, petal)
    })

    // Decay wind
    windRef.current.x *= 0.98
    windRef.current.y *= 0.98

    animationRef.current = requestAnimationFrame(animate)
  }, [createPetal, drawPetal])

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()

    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(dpr, dpr)
    }

    // Initialize petals
    petalsRef.current = Array.from({ length: 50 }, () =>
      createPetal(rect.width, rect.height)
    )
    // Distribute initial petals across the screen
    petalsRef.current.forEach((petal) => {
      petal.y = Math.random() * rect.height
    })
  }, [createPetal])

  useEffect(() => {
    setupCanvas()
    animate()

    window.addEventListener('resize', setupCanvas)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      window.removeEventListener('resize', setupCanvas)
    }
  }, [setupCanvas, animate])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Check for petal collection (touch petals to collect)
    petalsRef.current.forEach((petal, index) => {
      const dx = petal.x - x
      const dy = petal.y - y
      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance < 30) {
        // Collected!
        setCollected(c => c + 1)
        petalsRef.current[index] = createPetal(rect.width, rect.height)
      } else if (distance < 100) {
        // Push petals away slightly
        petal.x += dx * 0.05
        petal.y += dy * 0.05
      }
    })

    // Calculate wind from movement
    if (e.movementX || e.movementY) {
      windRef.current.x += e.movementX * 0.3
      windRef.current.y += e.movementY * 0.1
    }
  }, [createPetal])

  return (
    <div className="w-full h-full relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-rose-50 via-pink-50 to-orange-50" />

      {/* Subtle tree silhouettes */}
      <div className="absolute bottom-0 left-0 right-0 h-1/4 opacity-10">
        <svg viewBox="0 0 100 30" className="w-full h-full" preserveAspectRatio="none">
          <path d="M0 30 L0 15 Q10 5 20 12 Q25 8 30 10 Q35 5 45 8 L45 30 Z" fill="#2D2A27" />
          <path d="M40 30 L40 10 Q50 2 60 8 Q70 3 80 10 L80 30 Z" fill="#2D2A27" />
          <path d="M75 30 L75 12 Q85 5 95 10 Q100 8 100 12 L100 30 Z" fill="#2D2A27" />
        </svg>
      </div>

      {/* Petal canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none cursor-pointer"
        onPointerMove={handlePointerMove}
      />

      {/* Collection counter */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
                      px-6 py-2 rounded-full
                      bg-washi-50/80 backdrop-blur-md
                      border border-sakura-200/30">
        <span className="text-sumi-200 text-sm tracking-widest">
          {collected} petals collected
        </span>
      </div>

      {/* Hint */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10
                      text-sumi-50 text-xs tracking-wide animate-pulse-soft">
        Wave to create wind, touch to collect
      </div>
    </div>
  )
}
