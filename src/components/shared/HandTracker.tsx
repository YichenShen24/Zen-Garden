import { useRef, useEffect, useState } from 'react'
import { useHandTracking, HandState } from '../../hooks/useHandTracking'

interface HandTrackerProps {
  onHandUpdate: (hand: HandState, screenPos: { x: number; y: number } | null) => void
  showVideo?: boolean
}

export function HandTracker({ onHandUpdate, showVideo = true }: HandTrackerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isEnabled, setIsEnabled] = useState(false)
  const { handState, isLoading, error, startTracking, stopTracking } = useHandTracking(videoRef)

  useEffect(() => {
    if (isEnabled) {
      startTracking()
    } else {
      stopTracking()
    }
  }, [isEnabled, startTracking, stopTracking])

  useEffect(() => {
    // Convert normalized coordinates to screen coordinates
    if (handState.position && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const screenX = (1 - handState.position.x) * window.innerWidth // Mirror
      const screenY = handState.position.y * window.innerHeight

      onHandUpdate(handState, { x: screenX, y: screenY })
    } else {
      onHandUpdate(handState, null)
    }
  }, [handState, onHandUpdate])

  return (
    <div ref={containerRef} className="fixed bottom-4 right-4 z-50">
      {/* Camera toggle button */}
      <button
        onClick={() => setIsEnabled(!isEnabled)}
        className={`
          w-12 h-12 rounded-full flex items-center justify-center
          backdrop-blur-md shadow-washi border
          transition-all duration-300 ease-out
          hover:shadow-washi-lg hover:scale-105
          active:scale-95 touch-target
          ${isEnabled
            ? 'bg-koke-100/90 border-koke-200/50 text-koke-300'
            : 'bg-washi-50/90 border-washi-300/30 text-sumi-200'
          }
        `}
      >
        {isLoading ? (
          <span className="animate-spin">⏳</span>
        ) : (
          <span className="text-lg">{isEnabled ? '✋' : '👆'}</span>
        )}
      </button>

      {/* Video preview */}
      {isEnabled && showVideo && (
        <div className="absolute bottom-14 right-0 w-32 h-24 rounded-lg overflow-hidden
                        bg-sumi-400 shadow-washi-lg border border-washi-300/30">
          <video
            ref={videoRef}
            className="w-full h-full object-cover transform scale-x-[-1]"
            playsInline
            muted
          />

          {/* Hand detected indicator */}
          {handState.isDetected && (
            <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-koke-200 animate-pulse" />
          )}

          {/* Gesture indicator */}
          {handState.gesture !== 'none' && (
            <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-xs
                            bg-sumi-300/80 text-washi-100">
              {handState.gesture}
            </div>
          )}
        </div>
      )}

      {/* Hidden video for when preview is off */}
      {isEnabled && !showVideo && (
        <video
          ref={videoRef}
          className="hidden"
          playsInline
          muted
        />
      )}

      {/* Error message */}
      {error && (
        <div className="absolute bottom-14 right-0 px-3 py-2 rounded-lg
                        bg-red-50 border border-red-200 text-red-600 text-xs
                        max-w-48">
          {error}
        </div>
      )}
    </div>
  )
}
