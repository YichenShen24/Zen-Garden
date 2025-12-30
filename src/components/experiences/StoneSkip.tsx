import { useRef, useEffect, useCallback, useState } from 'react'
import { HandData } from '../../App'

interface StoneSkipProps {
  handData: HandData
}

interface Stone {
  x: number
  y: number
  z: number // height above water
  vx: number
  vy: number
  vz: number
  rotation: number
  skips: number
  active: boolean
}

interface Ripple {
  x: number
  y: number
  radius: number
  opacity: number
}

export function StoneSkip({ handData }: StoneSkipProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stoneRef = useRef<Stone | null>(null)
  const ripplesRef = useRef<Ripple[]>([])
  const animationRef = useRef<number>()
  const [bestSkips, setBestSkips] = useState(0)
  const [lastSkips, setLastSkips] = useState(0)
  const [isHolding, setIsHolding] = useState(false)
  const throwStartRef = useRef<{ x: number; y: number; time: number } | null>(null)

  const addRipple = useCallback((x: number, y: number, size: number = 1) => {
    ripplesRef.current.push({
      x,
      y,
      radius: 5 * size,
      opacity: 0.6,
    })
  }, [])

  const throwStone = useCallback((vx: number, vy: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()

    stoneRef.current = {
      x: 80,
      y: rect.height * 0.6,
      z: 50,
      vx: vx,
      vy: vy,
      vz: -2,
      rotation: 0,
      skips: 0,
      active: true,
    }
  }, [])

  const animate = useCallback((time: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()

    // Sky
    const skyGradient = ctx.createLinearGradient(0, 0, 0, rect.height * 0.5)
    skyGradient.addColorStop(0, '#FF8C42')
    skyGradient.addColorStop(0.5, '#FFB366')
    skyGradient.addColorStop(1, '#FFD699')
    ctx.fillStyle = skyGradient
    ctx.fillRect(0, 0, rect.width, rect.height * 0.5)

    // Water
    const waterGradient = ctx.createLinearGradient(0, rect.height * 0.5, 0, rect.height)
    waterGradient.addColorStop(0, '#4A6741')
    waterGradient.addColorStop(1, '#3A5731')
    ctx.fillStyle = waterGradient
    ctx.fillRect(0, rect.height * 0.5, rect.width, rect.height * 0.5)

    // Water shimmer
    ctx.globalAlpha = 0.1
    for (let i = 0; i < 20; i++) {
      const shimmerX = (time * 0.02 + i * 50) % (rect.width + 100) - 50
      const shimmerY = rect.height * 0.5 + Math.sin(time * 0.001 + i) * 20 + i * 15

      ctx.strokeStyle = '#FFE4AA'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(shimmerX, shimmerY)
      ctx.lineTo(shimmerX + 40 + Math.random() * 20, shimmerY)
      ctx.stroke()
    }
    ctx.globalAlpha = 1

    // Sun
    ctx.beginPath()
    ctx.arc(rect.width * 0.8, rect.height * 0.15, 40, 0, Math.PI * 2)
    ctx.fillStyle = '#FFE4AA'
    ctx.fill()

    // Draw ripples
    ripplesRef.current = ripplesRef.current.filter(ripple => {
      ripple.radius += 1.5
      ripple.opacity -= 0.015

      if (ripple.opacity <= 0) return false

      ctx.beginPath()
      ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(255, 255, 255, ${ripple.opacity})`
      ctx.lineWidth = 2
      ctx.stroke()

      return true
    })

    // Update and draw stone
    const stone = stoneRef.current
    if (stone && stone.active) {
      stone.x += stone.vx
      stone.y += stone.vy * 0.3 // Perspective
      stone.z += stone.vz
      stone.vz += 0.3 // Gravity
      stone.rotation += 0.2

      // Check for water contact
      if (stone.z <= 0 && stone.y > rect.height * 0.5) {
        stone.z = 0

        if (stone.vx > 2) {
          // Skip!
          stone.vz = -stone.vz * 0.6
          stone.vx *= 0.85
          stone.skips++
          addRipple(stone.x, stone.y, 1 + stone.skips * 0.2)

          // Play skip sound
          const audioContext = new AudioContext()
          const osc = audioContext.createOscillator()
          const gain = audioContext.createGain()
          osc.connect(gain)
          gain.connect(audioContext.destination)
          osc.frequency.value = 800 - stone.skips * 50
          gain.gain.setValueAtTime(0.1, audioContext.currentTime)
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
          osc.start()
          osc.stop(audioContext.currentTime + 0.1)
        } else {
          // Sink
          stone.active = false
          addRipple(stone.x, stone.y, 2)
          setLastSkips(stone.skips)
          setBestSkips(b => Math.max(b, stone.skips))
        }
      }

      // Off screen
      if (stone.x > rect.width + 50) {
        stone.active = false
        setLastSkips(stone.skips)
        setBestSkips(b => Math.max(b, stone.skips))
      }

      // Draw stone shadow
      ctx.beginPath()
      ctx.ellipse(stone.x, stone.y + stone.z, 12, 4, 0, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
      ctx.fill()

      // Draw stone
      ctx.save()
      ctx.translate(stone.x, stone.y - stone.z)
      ctx.rotate(stone.rotation)

      ctx.beginPath()
      ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#6B6560'
      ctx.fill()
      ctx.strokeStyle = '#4A4540'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.restore()
    }

    // Hand holding stone indicator
    if (handData.state.isPinching && !stoneRef.current?.active) {
      setIsHolding(true)
      if (!throwStartRef.current && handData.screenPos) {
        throwStartRef.current = { ...handData.screenPos, time: Date.now() }
      }

      // Draw stone in hand
      if (handData.screenPos) {
        ctx.save()
        ctx.translate(handData.screenPos.x, handData.screenPos.y)

        ctx.beginPath()
        ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2)
        ctx.fillStyle = '#6B6560'
        ctx.fill()

        ctx.restore()
      }
    } else if (isHolding && throwStartRef.current && handData.screenPos) {
      // Released - throw!
      const dx = handData.screenPos.x - throwStartRef.current.x
      const dy = handData.screenPos.y - throwStartRef.current.y
      const dt = (Date.now() - throwStartRef.current.time) / 1000

      const speed = Math.sqrt(dx * dx + dy * dy) / dt / 100
      if (speed > 1) {
        throwStone(Math.min(speed, 15), dy / Math.abs(dx) * 2)
      }

      setIsHolding(false)
      throwStartRef.current = null
    }

    // Shore
    ctx.fillStyle = '#A89580'
    ctx.beginPath()
    ctx.moveTo(0, rect.height * 0.65)
    ctx.lineTo(0, rect.height)
    ctx.lineTo(100, rect.height)
    ctx.lineTo(120, rect.height * 0.55)
    ctx.closePath()
    ctx.fill()

    animationRef.current = requestAnimationFrame(animate)
  }, [handData, isHolding, addRipple, throwStone])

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

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (stoneRef.current?.active) return

    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = e.clientX - rect.left
    const power = Math.min((x / rect.width) * 15 + 5, 15)
    throwStone(power, -1)
  }, [throwStone])

  return (
    <div className="w-full h-full relative overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none cursor-pointer"
        onClick={handleClick}
      />

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-4">
        <div className="px-6 py-2 rounded-full bg-washi-50/80 backdrop-blur-md
                        border border-cha-200/30 text-sumi-200 text-xs tracking-wide">
          Last: {lastSkips} skips | Best: {bestSkips}
        </div>
      </div>

      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10
                      text-washi-100 text-xs tracking-wide animate-pulse-soft">
        Pinch to grab, swipe to throw (or tap screen)
      </div>
    </div>
  )
}
