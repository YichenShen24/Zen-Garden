import { useRef, useEffect, useCallback, useState } from 'react'
import { HandData } from '../../App'

interface DandelionProps {
  handData: HandData
}

interface Seed {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  opacity: number
  attached: boolean
  angle: number
}

export function Dandelion({ handData }: DandelionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const seedsRef = useRef<Seed[]>([])
  const animationRef = useRef<number>()
  const [blownSeeds, setBlownSeeds] = useState(0)
  const lastHandPos = useRef<{ x: number; y: number } | null>(null)
  const [windForce, setWindForce] = useState({ x: 0, y: 0 })

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1

    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)

    // Initialize seeds in a spherical pattern
    const numSeeds = 40
    seedsRef.current = Array.from({ length: numSeeds }, (_, i) => {
      const angle = (i / numSeeds) * Math.PI * 2
      const layer = Math.floor(i / 10)
      const layerAngle = (i % 10) / 10 * Math.PI * 0.8 + 0.1

      return {
        x: rect.width / 2,
        y: rect.height * 0.5,
        vx: 0,
        vy: 0,
        rotation: angle,
        opacity: 1,
        attached: true,
        angle: angle + layer * 0.3,
      }
    })
  }, [])

  const drawSeed = useCallback((ctx: CanvasRenderingContext2D, seed: Seed, cx: number, cy: number) => {
    ctx.save()

    if (seed.attached) {
      // Attached to dandelion
      const stemLength = 30
      const x = cx + Math.cos(seed.angle) * stemLength
      const y = cy + Math.sin(seed.angle) * stemLength * 0.6 - 20

      ctx.translate(x, y)
      ctx.rotate(seed.angle + Math.PI / 2)
    } else {
      // Flying
      ctx.translate(seed.x, seed.y)
      ctx.rotate(seed.rotation)
    }

    ctx.globalAlpha = seed.opacity

    // Stem
    ctx.strokeStyle = '#E8E0D0'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -15)
    ctx.stroke()

    // Fluffy part (parachute)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
    ctx.lineWidth = 0.5
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(0, -15)
      ctx.lineTo(Math.cos(a) * 8, -15 + Math.sin(a) * 8 - 5)
      ctx.stroke()
    }

    // Center
    ctx.beginPath()
    ctx.arc(0, -15, 2, 0, Math.PI * 2)
    ctx.fillStyle = '#FFF8E8'
    ctx.fill()

    ctx.restore()
  }, [])

  const animate = useCallback((time: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const cx = rect.width / 2
    const cy = rect.height * 0.55

    // Sky gradient
    const skyGradient = ctx.createLinearGradient(0, 0, 0, rect.height)
    skyGradient.addColorStop(0, '#87CEEB')
    skyGradient.addColorStop(0.6, '#B0E0E6')
    skyGradient.addColorStop(1, '#98D8A0')
    ctx.fillStyle = skyGradient
    ctx.fillRect(0, 0, rect.width, rect.height)

    // Detect blow gesture (open hand pushing forward)
    if (handData.screenPos && handData.state.isOpen) {
      if (lastHandPos.current) {
        const dx = handData.screenPos.x - lastHandPos.current.x
        const dy = handData.screenPos.y - lastHandPos.current.y
        const speed = Math.sqrt(dx * dx + dy * dy)

        if (speed > 5) {
          setWindForce({ x: dx * 0.5, y: dy * 0.3 })

          // Blow seeds off
          const blowX = handData.screenPos.x
          const blowY = handData.screenPos.y

          seedsRef.current.forEach(seed => {
            if (seed.attached) {
              const seedX = cx + Math.cos(seed.angle) * 30
              const seedY = cy + Math.sin(seed.angle) * 18 - 20
              const dist = Math.sqrt((blowX - seedX) ** 2 + (blowY - seedY) ** 2)

              if (dist < 150 && Math.random() < 0.3) {
                seed.attached = false
                seed.x = seedX
                seed.y = seedY
                seed.vx = dx * 0.2 + (Math.random() - 0.5) * 2
                seed.vy = dy * 0.2 - Math.random() * 2
                setBlownSeeds(b => b + 1)
              }
            }
          })
        }
      }
      lastHandPos.current = { ...handData.screenPos }
    } else {
      lastHandPos.current = null
    }

    // Decay wind
    setWindForce(w => ({ x: w.x * 0.95, y: w.y * 0.95 }))

    // Draw stem
    ctx.strokeStyle = '#5A7A4A'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(cx, rect.height)
    ctx.bezierCurveTo(
      cx - 20, rect.height * 0.8,
      cx + 10, rect.height * 0.65,
      cx, cy
    )
    ctx.stroke()

    // Draw dandelion head
    ctx.beginPath()
    ctx.arc(cx, cy - 20, 15, 0, Math.PI * 2)
    ctx.fillStyle = '#8B7355'
    ctx.fill()

    // Update and draw seeds
    seedsRef.current.forEach(seed => {
      if (!seed.attached) {
        // Apply wind and gravity
        seed.vx += windForce.x * 0.01 + (Math.random() - 0.5) * 0.1
        seed.vy += 0.02 + windForce.y * 0.01 // Gentle gravity
        seed.vx *= 0.99
        seed.vy *= 0.99

        seed.x += seed.vx
        seed.y += seed.vy
        seed.rotation += 0.02

        // Fade out when off screen
        if (seed.y > rect.height || seed.x < -50 || seed.x > rect.width + 50) {
          seed.opacity -= 0.02
        }
      }

      if (seed.opacity > 0) {
        drawSeed(ctx, seed, cx, cy)
      }
    })

    animationRef.current = requestAnimationFrame(animate)
  }, [handData, windForce, drawSeed])

  useEffect(() => {
    setupCanvas()
    animationRef.current = requestAnimationFrame(animate)

    window.addEventListener('resize', setupCanvas)
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
      window.removeEventListener('resize', setupCanvas)
    }
  }, [setupCanvas, animate])

  const reset = useCallback(() => {
    setupCanvas()
    setBlownSeeds(0)
  }, [setupCanvas])

  return (
    <div className="w-full h-full relative overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none"
      />

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-4">
        <div className="px-6 py-2 rounded-full bg-washi-50/80 backdrop-blur-md
                        border border-koke-200/30 text-sumi-200 text-xs tracking-wide">
          {blownSeeds} wishes sent
        </div>
        {blownSeeds > 30 && (
          <button
            onClick={reset}
            className="px-4 py-2 rounded-full bg-koke-100/80 backdrop-blur-md
                       border border-koke-200/30 text-sumi-200 text-xs tracking-wide
                       hover:bg-koke-100 transition-colors"
          >
            New flower
          </button>
        )}
      </div>

      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10
                      text-sumi-100 text-xs tracking-wide animate-pulse-soft">
        Wave open hand to blow the seeds
      </div>
    </div>
  )
}
