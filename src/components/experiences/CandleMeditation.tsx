import { useRef, useEffect, useCallback, useState } from 'react'
import { HandData } from '../../App'

interface CandleMeditationProps {
  handData: HandData
}

export function CandleMeditation({ handData }: CandleMeditationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const [flameSize, setFlameSize] = useState(1)
  const [isLit, setIsLit] = useState(true)

  const animate = useCallback((time: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const cx = rect.width / 2
    const cy = rect.height / 2 + 50

    // Dark background
    ctx.fillStyle = '#1a1510'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Calculate hand distance to flame
    let handDistance = 999
    let windX = 0
    if (handData.screenPos) {
      const dx = handData.screenPos.x - cx
      const dy = handData.screenPos.y - (cy - 100)
      handDistance = Math.sqrt(dx * dx + dy * dy)
      windX = dx * 0.01

      // Open hand = bigger flame (breathe in)
      // Closed hand near = extinguish
      if (handData.state.isOpen && handDistance < 200) {
        setFlameSize(s => Math.min(1.5, s + 0.02))
      } else if (handData.state.gesture === 'closed' && handDistance < 100) {
        setFlameSize(s => Math.max(0, s - 0.05))
        if (flameSize < 0.1) setIsLit(false)
      } else {
        setFlameSize(s => s + (1 - s) * 0.02)
      }
    } else {
      setFlameSize(s => s + (1 - s) * 0.02)
    }

    // Relight with open hand
    if (!isLit && handData.state.isOpen && handDistance < 100) {
      setIsLit(true)
      setFlameSize(0.3)
    }

    // Candle body
    const candleWidth = 40
    const candleHeight = 120

    // Candle glow
    if (isLit) {
      const glowRadius = 150 * flameSize
      const glow = ctx.createRadialGradient(cx, cy - 80, 0, cx, cy - 80, glowRadius)
      glow.addColorStop(0, `rgba(255, 200, 100, ${0.3 * flameSize})`)
      glow.addColorStop(0.5, `rgba(255, 150, 50, ${0.1 * flameSize})`)
      glow.addColorStop(1, 'rgba(255, 100, 0, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, rect.width, rect.height)
    }

    // Candle
    const candleGradient = ctx.createLinearGradient(cx - candleWidth/2, 0, cx + candleWidth/2, 0)
    candleGradient.addColorStop(0, '#E8DED0')
    candleGradient.addColorStop(0.5, '#FFF8F0')
    candleGradient.addColorStop(1, '#E8DED0')

    ctx.fillStyle = candleGradient
    ctx.beginPath()
    ctx.roundRect(cx - candleWidth/2, cy, candleWidth, candleHeight, 5)
    ctx.fill()

    // Wick
    ctx.strokeStyle = '#2a2a2a'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx, cy - 15)
    ctx.stroke()

    // Flame
    if (isLit && flameSize > 0.05) {
      const flicker = Math.sin(time * 0.02) * 3 + Math.sin(time * 0.05) * 2
      const flickerX = Math.sin(time * 0.03) * 2 + windX * 20

      // Outer flame
      ctx.beginPath()
      ctx.moveTo(cx + flickerX, cy - 15)
      ctx.bezierCurveTo(
        cx - 20 * flameSize + flickerX, cy - 40 * flameSize,
        cx - 15 * flameSize + flickerX, cy - 80 * flameSize + flicker,
        cx + flickerX, cy - 100 * flameSize + flicker
      )
      ctx.bezierCurveTo(
        cx + 15 * flameSize + flickerX, cy - 80 * flameSize + flicker,
        cx + 20 * flameSize + flickerX, cy - 40 * flameSize,
        cx + flickerX, cy - 15
      )

      const flameGradient = ctx.createLinearGradient(cx, cy - 100 * flameSize, cx, cy - 15)
      flameGradient.addColorStop(0, '#FF6B00')
      flameGradient.addColorStop(0.3, '#FF9500')
      flameGradient.addColorStop(0.7, '#FFCC00')
      flameGradient.addColorStop(1, '#FFE4AA')

      ctx.fillStyle = flameGradient
      ctx.fill()

      // Inner flame (blue core)
      ctx.beginPath()
      ctx.moveTo(cx + flickerX * 0.5, cy - 15)
      ctx.bezierCurveTo(
        cx - 8 * flameSize + flickerX * 0.5, cy - 25 * flameSize,
        cx - 5 * flameSize + flickerX * 0.5, cy - 40 * flameSize,
        cx + flickerX * 0.5, cy - 50 * flameSize + flicker * 0.5
      )
      ctx.bezierCurveTo(
        cx + 5 * flameSize + flickerX * 0.5, cy - 40 * flameSize,
        cx + 8 * flameSize + flickerX * 0.5, cy - 25 * flameSize,
        cx + flickerX * 0.5, cy - 15
      )

      const innerGradient = ctx.createLinearGradient(cx, cy - 50 * flameSize, cx, cy - 15)
      innerGradient.addColorStop(0, '#4169E1')
      innerGradient.addColorStop(1, '#FFE4AA')

      ctx.fillStyle = innerGradient
      ctx.fill()
    }

    // Holder
    ctx.fillStyle = '#5C4033'
    ctx.beginPath()
    ctx.ellipse(cx, cy + candleHeight, candleWidth * 0.8, 10, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#4A3728'
    ctx.beginPath()
    ctx.roundRect(cx - candleWidth * 0.7, cy + candleHeight, candleWidth * 1.4, 25, 5)
    ctx.fill()

    animationRef.current = requestAnimationFrame(animate)
  }, [handData, flameSize, isLit])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1

    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [animate])

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#1a1510]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none"
      />

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
                      px-6 py-2 rounded-full bg-sumi-400/60 backdrop-blur-md
                      border border-sumi-300/20 text-washi-200 text-xs tracking-wide">
        {isLit ? 'Open hand to grow, close to extinguish' : 'Open hand near wick to relight'}
      </div>
    </div>
  )
}
