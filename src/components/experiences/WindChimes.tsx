import { useRef, useEffect, useState, useCallback } from 'react'
import { HandData } from '../../App'

interface WindChimesProps {
  handData: HandData
}

interface Chime {
  id: number
  x: number
  length: number
  angle: number
  velocity: number
  note: number
}

const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50] // C5 to C6

function playChimeSound(frequency: number) {
  const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()

  const oscillator = audioContext.createOscillator()
  const gainNode = audioContext.createGain()

  oscillator.connect(gainNode)
  gainNode.connect(audioContext.destination)

  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime)

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 2)

  oscillator.start(audioContext.currentTime)
  oscillator.stop(audioContext.currentTime + 2)
}

export function WindChimes({ handData }: WindChimesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chimesRef = useRef<Chime[]>([])
  const animationRef = useRef<number>()
  const lastHandX = useRef<number | null>(null)
  const [windStrength, setWindStrength] = useState(0)

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1

    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr

    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)

    // Initialize chimes
    const numChimes = 7
    const spacing = rect.width / (numChimes + 1)

    chimesRef.current = Array.from({ length: numChimes }, (_, i) => ({
      id: i,
      x: spacing * (i + 1),
      length: 80 + i * 20,
      angle: 0,
      velocity: 0,
      note: i,
    }))
  }, [])

  const animate = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw mounting bar
    ctx.fillStyle = '#8B7355'
    ctx.fillRect(rect.width * 0.1, 60, rect.width * 0.8, 8)

    // Draw and update chimes
    chimesRef.current.forEach(chime => {
      // Physics
      const gravity = 0.001
      const damping = 0.995
      const windForce = windStrength * 0.002

      chime.velocity += -gravity * Math.sin(chime.angle) + windForce
      chime.velocity *= damping
      chime.angle += chime.velocity

      // Collision detection with hand
      if (handData.screenPos) {
        const chimeEndX = chime.x + Math.sin(chime.angle) * chime.length
        const chimeEndY = 68 + Math.cos(chime.angle) * chime.length
        const dx = handData.screenPos.x - chimeEndX
        const dy = handData.screenPos.y - chimeEndY

        if (Math.abs(dx) < 30 && Math.abs(dy) < 30) {
          chime.velocity += dx * 0.005
          if (Math.abs(chime.velocity) > 0.02) {
            playChimeSound(NOTES[chime.note])
          }
        }
      }

      // Draw string
      ctx.beginPath()
      ctx.moveTo(chime.x, 68)
      ctx.lineTo(
        chime.x + Math.sin(chime.angle) * 20,
        68 + Math.cos(chime.angle) * 20
      )
      ctx.strokeStyle = '#A89580'
      ctx.lineWidth = 1
      ctx.stroke()

      // Draw chime tube
      const tubeX = chime.x + Math.sin(chime.angle) * 20
      const tubeY = 68 + Math.cos(chime.angle) * 20

      ctx.save()
      ctx.translate(tubeX, tubeY)
      ctx.rotate(chime.angle)

      // Metallic gradient
      const gradient = ctx.createLinearGradient(-8, 0, 8, 0)
      gradient.addColorStop(0, '#C4B5A5')
      gradient.addColorStop(0.3, '#E5DED3')
      gradient.addColorStop(0.5, '#F0EBE3')
      gradient.addColorStop(0.7, '#E5DED3')
      gradient.addColorStop(1, '#C4B5A5')

      ctx.fillStyle = gradient
      ctx.fillRect(-8, 0, 16, chime.length)

      // Cap
      ctx.fillStyle = '#8B7355'
      ctx.fillRect(-10, 0, 20, 6)
      ctx.fillRect(-10, chime.length - 6, 20, 6)

      ctx.restore()
    })

    // Decay wind
    setWindStrength(prev => prev * 0.95)

    animationRef.current = requestAnimationFrame(animate)
  }, [handData.screenPos, windStrength])

  useEffect(() => {
    setupCanvas()
    animationRef.current = requestAnimationFrame(animate)

    window.addEventListener('resize', setupCanvas)
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
      window.removeEventListener('resize', setupCanvas)
    }
  }, [setupCanvas, animate])

  // Detect hand wave
  useEffect(() => {
    if (handData.screenPos) {
      if (lastHandX.current !== null) {
        const dx = handData.screenPos.x - lastHandX.current
        setWindStrength(prev => Math.max(-20, Math.min(20, prev + dx * 0.1)))
      }
      lastHandX.current = handData.screenPos.x
    }
  }, [handData.screenPos])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (e.movementX) {
      setWindStrength(prev => Math.max(-20, Math.min(20, prev + e.movementX * 0.2)))
    }
  }, [])

  return (
    <div className="w-full h-full relative overflow-hidden">
      {/* Sky gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#87CEEB] via-[#E0F0FF] to-[#FFF5E6]" />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none cursor-pointer"
        onPointerMove={handlePointerMove}
      />

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
                      px-6 py-2 rounded-full bg-washi-50/80 backdrop-blur-md
                      border border-washi-300/30 text-sumi-200 text-xs tracking-wide">
        Wave your hand to create wind
      </div>
    </div>
  )
}
