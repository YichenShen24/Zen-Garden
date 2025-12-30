import { experiences } from '../../types/experiences'
import { HandData } from '../../App'
import { BubbleWrap } from './BubbleWrap'
import { FoggyWindow } from './FoggyWindow'
import { PetalRain } from './PetalRain'
import { ZenSand } from './ZenSand'
import { KoiPond } from './KoiPond'
import { WindChimes } from './WindChimes'
import { Fireflies } from './Fireflies'
import { CandleMeditation } from './CandleMeditation'
import { Dandelion } from './Dandelion'
import { StoneSkip } from './StoneSkip'
import { ComingSoon } from './ComingSoon'

interface ExperienceViewProps {
  experienceId: string
  onBack: () => void
  handData: HandData
}

export function ExperienceView({ experienceId, onBack, handData }: ExperienceViewProps) {
  const experience = experiences.find(e => e.id === experienceId)

  if (!experience) {
    return null
  }

  const renderExperience = () => {
    switch (experienceId) {
      case 'bubble-wrap':
        return <BubbleWrap handData={handData} />
      case 'foggy-window':
        return <FoggyWindow handData={handData} />
      case 'petals':
        return <PetalRain handData={handData} />
      case 'zen-sand':
        return <ZenSand handData={handData} />
      case 'koi-pond':
        return <KoiPond handData={handData} />
      case 'wind-chimes':
        return <WindChimes handData={handData} />
      case 'fireflies':
        return <Fireflies handData={handData} />
      case 'candle':
        return <CandleMeditation handData={handData} />
      case 'dandelion':
        return <Dandelion handData={handData} />
      case 'stone-skip':
        return <StoneSkip handData={handData} />
      default:
        return <ComingSoon name={experience.name} />
    }
  }

  return (
    <div className="fixed inset-0 bg-washi-100 z-40 animate-fade-in">
      {/* Back button */}
      <button
        onClick={onBack}
        className="fixed top-4 left-4 z-50 flex items-center gap-2
                   px-4 py-2 rounded-full
                   bg-washi-50/90 backdrop-blur-md shadow-washi
                   border border-washi-300/30
                   text-sumi-200 text-sm tracking-wide
                   transition-all duration-300 ease-out
                   hover:shadow-washi-lg hover:bg-washi-50
                   active:scale-95
                   touch-target"
      >
        <span>←</span>
        <span className="hidden sm:inline">Back</span>
      </button>

      {/* Experience name */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50
                      px-6 py-2 rounded-full
                      bg-washi-50/80 backdrop-blur-md
                      border border-washi-300/20">
        <span className="text-sumi-200 text-sm tracking-widest">
          {experience.nameJp} · {experience.name}
        </span>
      </div>

      {/* Experience content */}
      <div className="w-full h-full">
        {renderExperience()}
      </div>
    </div>
  )
}
