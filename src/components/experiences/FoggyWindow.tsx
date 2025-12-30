import { useRef, useEffect, useCallback, useState } from 'react'
import { HandData } from '../../App'

interface FoggyWindowProps {
  handData: HandData
}

const BACKGROUNDS = [
  'linear-gradient(180deg, #2D3748 0%, #1A202C 50%, #171923 100%)', // Night city
  'linear-gradient(180deg, #4A5568 0%, #2D3748 100%)', // Rainy day
  'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)', // Starry night
]

export function FoggyWindow({ handData }: FoggyWindowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fogCanvasRef = useRef<HTMLCanvasElement>(null)
  const [bgIndex, setBgIndex] = useState(0)
  const isDrawing = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })

  // Hand gesture wiping
  useEffect(() => {
    if (handData.screenPos && handData.state.isOpen) {
      wipe(handData.screenPos.x, handData.screenPos.y)
    }
  }, [handData.screenPos, handData.state.isOpen])

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const fogCanvas = fogCanvasRef.current
    if (!canvas || !fogCanvas) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()

    // Set canvas size
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    fogCanvas.width = rect.width * dpr
    fogCanvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    const fogCtx = fogCanvas.getContext('2d')
    if (!ctx || !fogCtx) return

    ctx.scale(dpr, dpr)
    fogCtx.scale(dpr, dpr)

    // Draw fog overlay
    fogCtx.fillStyle = 'rgba(200, 195, 188, 0.95)'
    fogCtx.fillRect(0, 0, rect.width, rect.height)

    // Add some texture to the fog
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * rect.width
      const y = Math.random() * rect.height
      const radius = Math.random() * 50 + 10
      const gradient = fogCtx.createRadialGradient(x, y, 0, x, y, radius)
      gradient.addColorStop(0, 'rgba(210, 205, 195, 0.3)')
      gradient.addColorStop(1, 'rgba(200, 195, 188, 0)')
      fogCtx.fillStyle = gradient
      fogCtx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }

    // Add water droplets
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * rect.width
      const y = Math.random() * rect.height
      const radius = Math.random() * 3 + 1

      fogCtx.beginPath()
      fogCtx.arc(x, y, radius, 0, Math.PI * 2)
      fogCtx.fillStyle = 'rgba(180, 175, 168, 0.6)'
      fogCtx.fill()
    }
  }, [])

  useEffect(() => {
    setupCanvas()
    window.addEventListener('resize', setupCanvas)
    return () => window.removeEventListener('resize', setupCanvas)
  }, [setupCanvas])

  const wipe = useCallback((x: number, y: number) => {
    const fogCanvas = fogCanvasRef.current
    if (!fogCanvas) return

    const fogCtx = fogCanvas.getContext('2d')
    if (!fogCtx) return

    const rect = fogCanvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1

    const canvasX = (x - rect.left)
    const canvasY = (y - rect.top)

    // Use destination-out to erase
    fogCtx.globalCompositeOperation = 'destination-out'

    // Draw a soft-edged circle to wipe
    const gradient = fogCtx.createRadialGradient(
      canvasX, canvasY, 0,
      canvasX, canvasY, 40
    )
    gradient.addColorStop(0, 'rgba(0, 0, 0, 1)')
    gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.8)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

    fogCtx.fillStyle = gradient
    fogCtx.beginPath()
    fogCtx.arc(canvasX, canvasY, 40, 0, Math.PI * 2)
    fogCtx.fill()

    // Draw line between last position and current for smooth wiping
    if (isDrawing.current) {
      fogCtx.lineWidth = 50
      fogCtx.lineCap = 'round'
      fogCtx.strokeStyle = 'rgba(0, 0, 0, 0.8)'
      fogCtx.beginPath()
      fogCtx.moveTo(lastPos.current.x, lastPos.current.y)
      fogCtx.lineTo(canvasX, canvasY)
      fogCtx.stroke()
    }

    fogCtx.globalCompositeOperation = 'source-over'
    lastPos.current = { x: canvasX, y: canvasY }
  }, [])

  const handleStart = useCallback((e: React.PointerEvent) => {
    isDrawing.current = true
    const rect = fogCanvasRef.current?.getBoundingClientRect()
    if (rect) {
      lastPos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }
    wipe(e.clientX, e.clientY)
  }, [wipe])

  const handleMove = useCallback((e: React.PointerEvent) => {
    if (!isDrawing.current && e.pointerType !== 'touch') return
    wipe(e.clientX, e.clientY)
  }, [wipe])

  const handleEnd = useCallback(() => {
    isDrawing.current = false
  }, [])

  const resetFog = useCallback(() => {
    setupCanvas()
    setBgIndex((prev) => (prev + 1) % BACKGROUNDS.length)
  }, [setupCanvas])

  return (
    <div className="w-full h-full relative overflow-hidden">
      {/* Background scene */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{ background: BACKGROUNDS[bgIndex] }}
      >
        {/* Stars for night sky */}
        {bgIndex === 2 && (
          <div className="absolute inset-0">
            {Array.from({ length: 50 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-0.5 h-0.5 bg-white rounded-full animate-pulse-soft"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 60}%`,
                  animationDelay: `${Math.random() * 4}s`,
                  opacity: Math.random() * 0.5 + 0.3,
                }}
              />
            ))}
            {/* Moon */}
            <div className="absolute top-10 right-10 w-16 h-16 rounded-full bg-gradient-to-br from-yellow-100 to-yellow-200 opacity-80 shadow-lg" />
          </div>
        )}

        {/* Rain drops */}
        {bgIndex === 1 && (
          <div className="absolute inset-0 overflow-hidden">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-0.5 bg-white/20 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: '-20px',
                  height: `${Math.random() * 30 + 20}px`,
                  animation: `fall ${Math.random() * 1 + 0.5}s linear infinite`,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* City lights for night city */}
        {bgIndex === 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1/3">
            {Array.from({ length: 15 }).map((_, i) => (
              <div
                key={i}
                className="absolute bottom-0 bg-yellow-500/30 rounded-t"
                style={{
                  left: `${i * 7 + Math.random() * 3}%`,
                  width: `${Math.random() * 20 + 10}px`,
                  height: `${Math.random() * 100 + 50}px`,
                }}
              >
                {/* Windows */}
                {Array.from({ length: Math.floor(Math.random() * 5 + 3) }).map((_, j) => (
                  <div
                    key={j}
                    className="absolute w-1 h-1 bg-yellow-300/80 rounded-sm animate-pulse-soft"
                    style={{
                      left: `${Math.random() * 80}%`,
                      top: `${j * 20 + 10}%`,
                      animationDelay: `${Math.random() * 3}s`,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fog layer canvas */}
      <canvas
        ref={fogCanvasRef}
        className="absolute inset-0 w-full h-full touch-none cursor-pointer"
        onPointerDown={handleStart}
        onPointerMove={handleMove}
        onPointerUp={handleEnd}
        onPointerLeave={handleEnd}
      />

      {/* Hidden canvas for calculations */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Reset button */}
      <button
        onClick={resetFog}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
                   px-6 py-2 rounded-full
                   bg-washi-50/80 backdrop-blur-md
                   border border-washi-300/20
                   text-sumi-200 text-sm tracking-widest
                   transition-all duration-300
                   hover:bg-washi-50 active:scale-95"
      >
        New Scene
      </button>

      <style>{`
        @keyframes fall {
          0% { transform: translateY(-20px); }
          100% { transform: translateY(100vh); }
        }
      `}</style>
    </div>
  )
}
