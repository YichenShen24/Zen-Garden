import { useState, useCallback } from 'react'
import { Explorer } from './components/explorer/Explorer'
import { ExperienceView } from './components/experiences/ExperienceView'
import { AmbientPlayer } from './components/shared/AmbientPlayer'
import { HandTracker } from './components/shared/HandTracker'
import { HandState } from './hooks/useHandTracking'

export interface HandData {
  state: HandState
  screenPos: { x: number; y: number } | null
}

function App() {
  const [activeExperience, setActiveExperience] = useState<string | null>(null)
  const [handData, setHandData] = useState<HandData>({
    state: {
      isDetected: false,
      position: null,
      landmarks: null,
      gesture: 'none',
      isPinching: false,
      isOpen: false,
    },
    screenPos: null,
  })

  const handleHandUpdate = useCallback((state: HandState, screenPos: { x: number; y: number } | null) => {
    setHandData({ state, screenPos })
  }, [])

  return (
    <div className="min-h-screen relative">
      {/* Ambient music player */}
      <AmbientPlayer />

      {/* Hand tracker */}
      <HandTracker onHandUpdate={handleHandUpdate} showVideo={true} />

      {/* Hand cursor indicator */}
      {handData.state.isDetected && handData.screenPos && (
        <div
          className="fixed pointer-events-none z-40 transition-all duration-75"
          style={{
            left: handData.screenPos.x - 20,
            top: handData.screenPos.y - 20,
          }}
        >
          <div className={`
            w-10 h-10 rounded-full border-2 flex items-center justify-center
            transition-all duration-150
            ${handData.state.gesture === 'pinch'
              ? 'bg-sakura-100/50 border-sakura-200 scale-75'
              : handData.state.gesture === 'open'
              ? 'bg-koke-100/30 border-koke-200 scale-110'
              : handData.state.gesture === 'point'
              ? 'bg-cha-100/30 border-cha-200'
              : 'bg-washi-100/30 border-washi-300'
            }
          `}>
            <div className={`
              w-2 h-2 rounded-full
              ${handData.state.gesture === 'pinch'
                ? 'bg-sakura-200'
                : handData.state.gesture === 'open'
                ? 'bg-koke-200'
                : 'bg-sumi-100'
              }
            `} />
          </div>
        </div>
      )}

      {/* Main content */}
      {activeExperience ? (
        <ExperienceView
          experienceId={activeExperience}
          onBack={() => setActiveExperience(null)}
          handData={handData}
        />
      ) : (
        <Explorer onSelectExperience={setActiveExperience} handData={handData} />
      )}
    </div>
  )
}

export default App
