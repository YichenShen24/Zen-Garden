import { experiences } from '../../types/experiences'
import { ExperienceCard } from './ExperienceCard'
import { HandData } from '../../App'

interface ExplorerProps {
  onSelectExperience: (id: string) => void
  handData: HandData
}

export function Explorer({ onSelectExperience }: ExplorerProps) {
  return (
    <div className="min-h-screen px-4 py-8 md:px-8 lg:px-16 safe-top safe-bottom">
      {/* Header */}
      <header className="text-center mb-12 md:mb-16 animate-fade-in">
        <h1 className="text-4xl md:text-5xl lg:text-6xl text-sumi-300 mb-3 tracking-wider">
          禅 Zen Garden
        </h1>
        <p className="text-sumi-50 text-sm md:text-base tracking-widest uppercase">
          Meditative Hand Gestures
        </p>

        {/* Decorative element */}
        <div className="flex items-center justify-center gap-4 mt-6">
          <div className="w-12 h-px bg-gradient-to-r from-transparent to-cha-200" />
          <div className="w-1.5 h-1.5 rounded-full bg-koke-200" />
          <div className="w-12 h-px bg-gradient-to-l from-transparent to-cha-200" />
        </div>
      </header>

      {/* Experience Grid */}
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {experiences.map((experience, index) => (
            <ExperienceCard
              key={experience.id}
              experience={experience}
              index={index}
              onClick={() => onSelectExperience(experience.id)}
            />
          ))}
        </div>
      </div>

      {/* Footer hint */}
      <footer className="text-center mt-16 animate-fade-in opacity-0 delay-800">
        <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-washi-200/50">
          <span className="text-xl">👋</span>
          <span className="text-sumi-50 text-sm tracking-wide">
            Use hand gestures or tap to interact
          </span>
        </div>
      </footer>
    </div>
  )
}
