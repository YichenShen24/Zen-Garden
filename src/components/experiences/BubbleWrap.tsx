import { useState, useCallback, useRef, useEffect } from 'react'
import { HandData } from '../../App'

interface BubbleWrapProps {
  handData: HandData
}

interface Bubble {
  id: number
  popped: boolean
}

const GRID_SIZE = { cols: 8, rows: 12 }
const TOTAL_BUBBLES = GRID_SIZE.cols * GRID_SIZE.rows

// Pop sound using Web Audio API
function createPopSound() {
  const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()

  const oscillator = audioContext.createOscillator()
  const gainNode = audioContext.createGain()

  oscillator.connect(gainNode)
  gainNode.connect(audioContext.destination)

  oscillator.frequency.setValueAtTime(300 + Math.random() * 200, audioContext.currentTime)
  oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.1)

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)

  oscillator.start(audioContext.currentTime)
  oscillator.stop(audioContext.currentTime + 0.1)
}

export function BubbleWrap({ handData }: BubbleWrapProps) {
  const [bubbles, setBubbles] = useState<Bubble[]>(() =>
    Array.from({ length: TOTAL_BUBBLES }, (_, i) => ({ id: i, popped: false }))
  )
  const [poppedCount, setPoppedCount] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  // Hand gesture popping
  useEffect(() => {
    if (handData.state.isPinching && handData.screenPos && gridRef.current) {
      const element = document.elementFromPoint(handData.screenPos.x, handData.screenPos.y) as HTMLElement
      const bubbleId = element?.dataset?.bubbleId
      if (bubbleId) {
        popBubble(parseInt(bubbleId))
      }
    }
  }, [handData.state.isPinching, handData.screenPos])

  const popBubble = useCallback((id: number) => {
    setBubbles(prev => {
      const bubble = prev[id]
      if (bubble.popped) return prev

      createPopSound()
      setPoppedCount(c => c + 1)

      const newBubbles = [...prev]
      newBubbles[id] = { ...bubble, popped: true }
      return newBubbles
    })
  }, [])

  const resetBubbles = useCallback(() => {
    setBubbles(Array.from({ length: TOTAL_BUBBLES }, (_, i) => ({ id: i, popped: false })))
    setPoppedCount(0)
  }, [])

  // Handle touch/mouse drag to pop multiple bubbles
  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (e.pressure === 0 && e.pointerType !== 'touch') return

    const element = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement
    const bubbleId = element?.dataset?.bubbleId
    if (bubbleId) {
      popBubble(parseInt(bubbleId))
    }
  }, [popBubble])

  const allPopped = poppedCount === TOTAL_BUBBLES

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Pop counter */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
                      px-6 py-2 rounded-full
                      bg-washi-50/80 backdrop-blur-md
                      border border-washi-300/20">
        <span className="text-sumi-200 text-sm tracking-widest">
          {poppedCount} / {TOTAL_BUBBLES}
        </span>
      </div>

      {/* Reset button - shows when all popped */}
      {allPopped && (
        <button
          onClick={resetBubbles}
          className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10
                     px-6 py-3 rounded-full
                     bg-sumi-300 text-washi-100
                     text-sm tracking-widest uppercase
                     transition-all duration-300
                     hover:bg-sumi-200 active:scale-95
                     animate-fade-in"
        >
          New Sheet
        </button>
      )}

      {/* Bubble grid */}
      <div
        ref={(el) => { containerRef.current = el; gridRef.current = el; }}
        onPointerMove={handlePointerMove}
        className="grid gap-1 md:gap-2 touch-none select-none"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE.cols}, 1fr)`,
          maxWidth: '100%',
          maxHeight: 'calc(100vh - 120px)',
        }}
      >
        {bubbles.map((bubble) => (
          <button
            key={bubble.id}
            data-bubble-id={bubble.id}
            onClick={() => popBubble(bubble.id)}
            disabled={bubble.popped}
            className={`
              aspect-square rounded-full
              w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12
              transition-all duration-150 ease-out
              touch-target
              ${bubble.popped
                ? 'bg-washi-300/30 scale-90 shadow-inner-subtle'
                : 'bg-gradient-to-br from-washi-50 to-washi-200 shadow-washi hover:shadow-washi-lg hover:scale-105 active:scale-90'
              }
              border border-washi-300/20
            `}
          >
            {!bubble.popped && (
              <div className="w-full h-full rounded-full relative overflow-hidden">
                {/* Bubble highlight */}
                <div className="absolute top-1 left-1 w-2 h-2 md:w-3 md:h-3 rounded-full bg-white/60" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
