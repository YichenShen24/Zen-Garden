import { Experience } from '../../types/experiences'

interface ExperienceCardProps {
  experience: Experience
  index: number
  onClick: () => void
}

const colorMap = {
  koke: {
    bg: 'bg-koke-100/20',
    border: 'border-koke-200/30',
    text: 'text-koke-300',
    hover: 'hover:bg-koke-100/30 hover:border-koke-200/50',
  },
  cha: {
    bg: 'bg-cha-100/20',
    border: 'border-cha-200/30',
    text: 'text-cha-300',
    hover: 'hover:bg-cha-100/30 hover:border-cha-200/50',
  },
  sakura: {
    bg: 'bg-sakura-100/30',
    border: 'border-sakura-200/30',
    text: 'text-sakura-200',
    hover: 'hover:bg-sakura-100/50 hover:border-sakura-200/50',
  },
  sumi: {
    bg: 'bg-sumi-300/5',
    border: 'border-sumi-100/20',
    text: 'text-sumi-200',
    hover: 'hover:bg-sumi-300/10 hover:border-sumi-100/30',
  },
}

export function ExperienceCard({ experience, index, onClick }: ExperienceCardProps) {
  const colors = colorMap[experience.color]
  const delayClass = `delay-${(index % 8 + 1) * 100}`

  return (
    <button
      onClick={onClick}
      className={`
        group relative aspect-square rounded-2xl p-4 md:p-5
        ${colors.bg} ${colors.border} ${colors.hover}
        border backdrop-blur-sm
        transition-all duration-500 ease-out
        hover:shadow-washi-lg hover:-translate-y-1
        active:scale-95
        animate-fade-in-up opacity-0 ${delayClass}
        touch-target
      `}
    >
      {/* Kanji icon */}
      <div className={`
        text-3xl md:text-4xl lg:text-5xl font-serif ${colors.text}
        transition-transform duration-500 ease-out
        group-hover:scale-110
      `}>
        {experience.icon}
      </div>

      {/* Name */}
      <div className="absolute bottom-4 left-4 right-4 text-left">
        <h3 className="text-sumi-300 text-sm md:text-base font-medium tracking-wide mb-0.5">
          {experience.name}
        </h3>
        <p className="text-sumi-50 text-xs tracking-wider">
          {experience.nameJp}
        </p>
      </div>

      {/* Difficulty dots */}
      <div className="absolute top-4 right-4 flex gap-1">
        {[...Array(experience.difficulty)].map((_, i) => (
          <div
            key={i}
            className={`w-1 h-1 rounded-full ${colors.text} opacity-60`}
          />
        ))}
      </div>

      {/* Hover overlay effect */}
      <div className={`
        absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100
        transition-opacity duration-500
        bg-gradient-to-br from-white/5 to-transparent
      `} />
    </button>
  )
}
