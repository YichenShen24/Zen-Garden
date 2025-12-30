import { useState, useRef, useEffect } from 'react'

const AMBIENT_TRACKS = [
  {
    name: 'Forest Rain',
    // Royalty-free ambient nature sounds
    url: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_4dedf5bf94.mp3',
  },
  {
    name: 'Gentle Stream',
    url: 'https://cdn.pixabay.com/download/audio/2021/09/06/audio_0917b94c25.mp3',
  },
  {
    name: 'Night Garden',
    url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0c6ff1bab.mp3',
  },
]

export function AmbientPlayer() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.25)
  const [trackIndex, setTrackIndex] = useState(0)
  const [isExpanded, setIsExpanded] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.play().catch(console.log)
    }
  }, [trackIndex, isPlaying])

  const togglePlay = async () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        try {
          await audioRef.current.play()
        } catch (e) {
          console.log('Audio autoplay blocked')
        }
      }
      setIsPlaying(!isPlaying)
    }
  }

  const nextTrack = () => {
    setTrackIndex((prev) => (prev + 1) % AMBIENT_TRACKS.length)
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <audio
        ref={audioRef}
        src={AMBIENT_TRACKS[trackIndex].url}
        loop
        preload="none"
      />

      <div className="flex items-center gap-2">
        {/* Expanded controls */}
        <div className={`
          flex items-center gap-3 px-4 py-2 rounded-full
          bg-washi-50/90 backdrop-blur-md shadow-washi
          border border-washi-300/30
          transition-all duration-300 ease-out origin-right
          ${isExpanded ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}
        `}>
          {/* Track name */}
          <span className="text-xs text-sumi-100 tracking-wide min-w-20">
            {AMBIENT_TRACKS[trackIndex].name}
          </span>

          {/* Next track button */}
          <button
            onClick={nextTrack}
            className="w-6 h-6 rounded-full bg-washi-200 flex items-center justify-center
                       text-sumi-100 text-xs hover:bg-washi-300 transition-colors"
          >
            →
          </button>

          {/* Volume slider */}
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-16 h-1 bg-washi-300 rounded-full appearance-none cursor-pointer
                       [&::-webkit-slider-thumb]:appearance-none
                       [&::-webkit-slider-thumb]:w-3
                       [&::-webkit-slider-thumb]:h-3
                       [&::-webkit-slider-thumb]:bg-sumi-200
                       [&::-webkit-slider-thumb]:rounded-full
                       [&::-webkit-slider-thumb]:cursor-pointer"
          />
        </div>

        {/* Main play button */}
        <button
          onClick={togglePlay}
          onMouseEnter={() => setIsExpanded(true)}
          onMouseLeave={() => setIsExpanded(false)}
          className={`
            w-12 h-12 rounded-full flex items-center justify-center
            backdrop-blur-md shadow-washi border
            transition-all duration-300 ease-out
            hover:shadow-washi-lg hover:scale-105
            active:scale-95 touch-target
            ${isPlaying
              ? 'bg-koke-100/40 border-koke-200/50'
              : 'bg-washi-50/90 border-washi-300/30'
            }
          `}
        >
          {isPlaying ? (
            <div className="flex items-center gap-0.5">
              <div className="w-0.5 h-3 bg-koke-300 rounded animate-pulse" style={{ animationDelay: '0ms' }} />
              <div className="w-0.5 h-4 bg-koke-300 rounded animate-pulse" style={{ animationDelay: '150ms' }} />
              <div className="w-0.5 h-2 bg-koke-300 rounded animate-pulse" style={{ animationDelay: '300ms' }} />
            </div>
          ) : (
            <span className="text-sumi-100 text-sm">♪</span>
          )}
        </button>
      </div>
    </div>
  )
}
