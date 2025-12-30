import { useRef, useEffect, useCallback, useState } from 'react'
import { HandData } from '../../App'

interface ZenSandProps {
  handData: HandData
}

const SAND_COLOR = '#C4B5A5'
const TRACE_COLOR = '#8B7355'
const STONE_PATTERNS = [
  // Pattern 1: Circular ripples
  (ctx: CanvasRenderingContext2D, cx: number, cy: number) => {
    for (let i = 1; i <= 5; i++) {
      ctx.beginPath()
      ctx.arc(cx, cy, i * 25, 0, Math.PI * 2)
      ctx.strokeStyle = TRACE_COLOR
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.3
      ctx.stroke()
    }
  },
  // Pattern 2: Flowing waves
  (ctx: CanvasRenderingContext2D, cx: number, cy: number) => {
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.moveTo(cx - 100, cy + i * 15 - 50)
      ctx.bezierCurveTo(
        cx - 30, cy + i * 15 - 70,
        cx + 30, cy + i * 15 - 30,
        cx + 100, cy + i * 15 - 50
      )
      ctx.strokeStyle = TRACE_COLOR
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.25
      ctx.stroke()
    }
  },
]

export function ZenSand({ handData }: ZenSandProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const lastPos = useRef({ x: 0, y: 0 })
  const [patternIndex, setPatternIndex] = useState(0)

  // Hand gesture drawing
  useEffect(() => {
    if (handData.screenPos && handData.state.gesture === 'point') {
      if (lastPos.current.x === 0 && lastPos.current.y === 0) {
        lastPos.current = { x: handData.screenPos.x, y: handData.screenPos.y }
      }
      draw(handData.screenPos.x, handData.screenPos.y)
    }
  }, [handData.screenPos, handData.state.gesture])

  const drawSandTexture = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Base sand color
    ctx.fillStyle = SAND_COLOR
    ctx.fillRect(0, 0, width, height)

    // Add grain texture
    for (let i = 0; i < 5000; i++) {
      const x = Math.random() * width
      const y = Math.random() * height
      const brightness = Math.random() * 30 - 15

      ctx.fillStyle = `rgba(${139 + brightness}, ${115 + brightness}, ${85 + brightness}, 0.3)`
      ctx.fillRect(x, y, 1, 1)
    }

    // Add subtle horizontal lines (raked sand base pattern)
    ctx.strokeStyle = TRACE_COLOR
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.1
    for (let y = 0; y < height; y += 8) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }, [])

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()

    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.scale(dpr, dpr)
    drawSandTexture(ctx, rect.width, rect.height)

    // Draw initial stone pattern in center
    STONE_PATTERNS[patternIndex](ctx, rect.width / 2, rect.height / 2)
    ctx.globalAlpha = 1
  }, [drawSandTexture, patternIndex])

  useEffect(() => {
    setupCanvas()
    window.addEventListener('resize', setupCanvas)
    return () => window.removeEventListener('resize', setupCanvas)
  }, [setupCanvas])

  const draw = useCallback((x: number, y: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const canvasX = x - rect.left
    const canvasY = y - rect.top

    // Draw rake line
    ctx.beginPath()
    ctx.moveTo(lastPos.current.x, lastPos.current.y)
    ctx.lineTo(canvasX, canvasY)
    ctx.strokeStyle = TRACE_COLOR
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ctx.globalAlpha = 0.4
    ctx.stroke()

    // Draw multiple parallel lines for rake effect
    const angle = Math.atan2(canvasY - lastPos.current.y, canvasX - lastPos.current.x)
    const perpAngle = angle + Math.PI / 2

    for (let i = -2; i <= 2; i++) {
      if (i === 0) continue
      const offsetX = Math.cos(perpAngle) * i * 4
      const offsetY = Math.sin(perpAngle) * i * 4

      ctx.beginPath()
      ctx.moveTo(lastPos.current.x + offsetX, lastPos.current.y + offsetY)
      ctx.lineTo(canvasX + offsetX, canvasY + offsetY)
      ctx.strokeStyle = TRACE_COLOR
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.2
      ctx.stroke()
    }

    ctx.globalAlpha = 1
    lastPos.current = { x: canvasX, y: canvasY }
  }, [])

  const handleStart = useCallback((e: React.PointerEvent) => {
    setIsDrawing(true)
    const rect = canvasRef.current?.getBoundingClientRect()
    if (rect) {
      lastPos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }
  }, [])

  const handleMove = useCallback((e: React.PointerEvent) => {
    if (!isDrawing && e.pointerType !== 'touch') return
    if (e.pointerType === 'touch' || e.pressure > 0) {
      draw(e.clientX, e.clientY)
    }
  }, [isDrawing, draw])

  const handleEnd = useCallback(() => {
    setIsDrawing(false)
  }, [])

  const resetSand = useCallback(() => {
    setPatternIndex((prev) => (prev + 1) % STONE_PATTERNS.length)
    // setupCanvas will be called due to patternIndex change
  }, [])

  useEffect(() => {
    setupCanvas()
  }, [patternIndex, setupCanvas])

  return (
    <div className="w-full h-full relative overflow-hidden">
      {/* Decorative stones */}
      <div className="absolute top-1/4 left-1/4 w-16 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full opacity-40 blur-[1px]" />
      <div className="absolute bottom-1/3 right-1/4 w-12 h-8 bg-gradient-to-br from-gray-500 to-gray-700 rounded-full opacity-30 blur-[1px]" />
      <div className="absolute top-1/2 right-1/3 w-8 h-6 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full opacity-35 blur-[1px]" />

      {/* Sand canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
        onPointerDown={handleStart}
        onPointerMove={handleMove}
        onPointerUp={handleEnd}
        onPointerLeave={handleEnd}
      />

      {/* Controls */}
      <button
        onClick={resetSand}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
                   px-6 py-2 rounded-full
                   bg-washi-50/80 backdrop-blur-md
                   border border-cha-200/30
                   text-sumi-200 text-sm tracking-widest
                   transition-all duration-300
                   hover:bg-washi-50 active:scale-95"
      >
        Reset Garden
      </button>

      {/* Hint */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10
                      text-sumi-50 text-xs tracking-wide animate-pulse-soft">
        Draw to rake the sand
      </div>
    </div>
  )
}
