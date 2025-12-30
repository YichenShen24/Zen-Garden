import { useEffect, useRef, useState, useCallback } from 'react'
import { Hands, Results, NormalizedLandmarkList } from '@mediapipe/hands'
import { Camera } from '@mediapipe/camera_utils'

export interface HandPosition {
  x: number
  y: number
  z: number
}

export interface HandState {
  isDetected: boolean
  position: HandPosition | null
  landmarks: NormalizedLandmarkList | null
  gesture: 'open' | 'closed' | 'pinch' | 'point' | 'none'
  isPinching: boolean
  isOpen: boolean
}

const FINGER_TIPS = [4, 8, 12, 16, 20] // thumb, index, middle, ring, pinky
const FINGER_PIPS = [3, 6, 10, 14, 18]

function detectGesture(landmarks: NormalizedLandmarkList): HandState['gesture'] {
  if (!landmarks || landmarks.length < 21) return 'none'

  const thumb = landmarks[4]
  const index = landmarks[8]
  const middle = landmarks[12]
  const ring = landmarks[16]
  const pinky = landmarks[20]

  // Pinch: thumb and index close together
  const thumbIndexDist = Math.hypot(thumb.x - index.x, thumb.y - index.y)
  if (thumbIndexDist < 0.05) {
    return 'pinch'
  }

  // Check if fingers are extended
  const fingersExtended = FINGER_TIPS.map((tip, i) => {
    const pip = landmarks[FINGER_PIPS[i]]
    const tipLandmark = landmarks[tip]
    // Finger is extended if tip is above pip (for fingers) or to the side (for thumb)
    if (i === 0) {
      // Thumb - check x distance
      return Math.abs(tipLandmark.x - landmarks[2].x) > 0.05
    }
    return tipLandmark.y < pip.y
  })

  const extendedCount = fingersExtended.filter(Boolean).length

  // Point: only index extended
  if (fingersExtended[1] && !fingersExtended[2] && !fingersExtended[3] && !fingersExtended[4]) {
    return 'point'
  }

  // Open hand: most fingers extended
  if (extendedCount >= 4) {
    return 'open'
  }

  // Closed fist: most fingers not extended
  if (extendedCount <= 1) {
    return 'closed'
  }

  return 'none'
}

export function useHandTracking(videoRef: React.RefObject<HTMLVideoElement>) {
  const [handState, setHandState] = useState<HandState>({
    isDetected: false,
    position: null,
    landmarks: null,
    gesture: 'none',
    isPinching: false,
    isOpen: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const handsRef = useRef<Hands | null>(null)
  const cameraRef = useRef<Camera | null>(null)

  const onResults = useCallback((results: Results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0]
      const palm = landmarks[9] // Middle finger MCP as palm center
      const gesture = detectGesture(landmarks)

      setHandState({
        isDetected: true,
        position: { x: palm.x, y: palm.y, z: palm.z },
        landmarks,
        gesture,
        isPinching: gesture === 'pinch',
        isOpen: gesture === 'open',
      })
    } else {
      setHandState(prev => ({
        ...prev,
        isDetected: false,
        gesture: 'none',
        isPinching: false,
        isOpen: false,
      }))
    }
  }, [])

  const startTracking = useCallback(async () => {
    if (!videoRef.current) return

    try {
      setIsLoading(true)
      setError(null)

      const hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        },
      })

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0, // 0 = lite, faster
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      })

      hands.onResults(onResults)
      handsRef.current = hands

      const camera = new Camera(videoRef.current, {
        onFrame: async () => {
          if (handsRef.current && videoRef.current) {
            await handsRef.current.send({ image: videoRef.current })
          }
        },
        width: 640,
        height: 480,
      })

      await camera.start()
      cameraRef.current = camera
      setIsLoading(false)
    } catch (err) {
      console.error('Hand tracking error:', err)
      setError('Could not start camera. Please allow camera access.')
      setIsLoading(false)
    }
  }, [videoRef, onResults])

  const stopTracking = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.stop()
      cameraRef.current = null
    }
    if (handsRef.current) {
      handsRef.current.close()
      handsRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      stopTracking()
    }
  }, [stopTracking])

  return {
    handState,
    isLoading,
    error,
    startTracking,
    stopTracking,
  }
}
