interface ComingSoonProps {
  name: string
}

export function ComingSoon({ name }: ComingSoonProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <div className="text-center animate-fade-in">
        <div className="text-6xl mb-6 animate-float">🌸</div>
        <h2 className="text-2xl md:text-3xl text-sumi-300 mb-2 font-serif">
          {name}
        </h2>
        <p className="text-sumi-50 tracking-wide">
          Coming soon...
        </p>
      </div>
    </div>
  )
}
