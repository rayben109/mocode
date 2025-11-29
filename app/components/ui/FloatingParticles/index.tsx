import { useEffect, useState } from "react"

// Basic Floating Particles (Enhanced)
function FloatingParticles() {
  const [particles, setParticles] = useState<
    Array<{
      id: number
      x: number
      y: number
      size: number
      opacity: number
      speed: number
    }>
  >([])

  useEffect(() => {
    const newParticles = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 5 + 2, // Larger: 2-7px
      opacity: Math.random() * 0.5 + 0.3, // More visible: 0.3-0.8
      speed: Math.random() * 0.5 + 0.1,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-purple-400 animate-float"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
            animationDuration: `${20 / particle.speed}s`,
            animationDelay: `${particle.id * 0.1}s`,
          }}
        />
      ))}
    </div>
  )
}

// Gradient Particles (Purple to Blue)
function GradientParticles() {
  const [particles, setParticles] = useState<
    Array<{
      id: number
      x: number
      y: number
      size: number
      opacity: number
      speed: number
      color: string
    }>
  >([])

  useEffect(() => {
    const colors = [
      "bg-purple-400",
      "bg-purple-500",
      "bg-blue-400",
      "bg-blue-500",
      "bg-cyan-400",
    ]

    const newParticles = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 6 + 2,
      opacity: Math.random() * 0.6 + 0.3,
      speed: Math.random() * 0.5 + 0.1,
      color: colors[Math.floor(Math.random() * colors.length)],
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`absolute rounded-full ${particle.color} animate-float`}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
            animationDuration: `${20 / particle.speed}s`,
            animationDelay: `${particle.id * 0.1}s`,
          }}
        />
      ))}
    </div>
  )
}

// Glowing Particles with Blur
function GlowingParticles() {
  const [particles, setParticles] = useState<
    Array<{
      id: number
      x: number
      y: number
      size: number
      opacity: number
      speed: number
      blur: number
    }>
  >([])

  useEffect(() => {
    const newParticles = Array.from({ length: 35 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 8 + 3,
      opacity: Math.random() * 0.6 + 0.3,
      speed: Math.random() * 0.5 + 0.1,
      blur: Math.random() * 4 + 2, // 2-6px blur
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-purple-500 animate-float"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
            filter: `blur(${particle.blur}px)`,
            animationDuration: `${20 / particle.speed}s`,
            animationDelay: `${particle.id * 0.1}s`,
          }}
        />
      ))}
    </div>
  )
}

// Sparkle Particles (Stars)
function SparkleParticles() {
  const [particles, setParticles] = useState<
    Array<{
      id: number
      x: number
      y: number
      size: number
      opacity: number
      speed: number
      rotation: number
    }>
  >([])

  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      opacity: Math.random() * 0.7 + 0.3,
      speed: Math.random() * 0.5 + 0.1,
      rotation: Math.random() * 360,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute animate-float-spin"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
            animationDuration: `${20 / particle.speed}s`,
            animationDelay: `${particle.id * 0.1}s`,
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
              fill="url(#sparkle-gradient)"
            />
            <defs>
              <linearGradient
                id="sparkle-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(168, 85, 247, 0.8)" />
                <stop offset="100%" stopColor="rgba(59, 130, 246, 0.8)" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      ))}
    </div>
  )
}

// Bubble Particles (with border)
function BubbleParticles() {
  const [particles, setParticles] = useState<
    Array<{
      id: number
      x: number
      y: number
      size: number
      opacity: number
      speed: number
    }>
  >([])

  useEffect(() => {
    const newParticles = Array.from({ length: 25 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 20 + 10, // Larger bubbles: 10-30px
      opacity: Math.random() * 0.4 + 0.2,
      speed: Math.random() * 0.5 + 0.1,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full border-2 border-purple-400 bg-purple-100/30 animate-float backdrop-blur-sm"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
            animationDuration: `${25 / particle.speed}s`,
            animationDelay: `${particle.id * 0.15}s`,
          }}
        />
      ))}
    </div>
  )
}

// Pulsing Particles (scale animation)
function PulsingParticles() {
  const [particles, setParticles] = useState<
    Array<{
      id: number
      x: number
      y: number
      size: number
      opacity: number
      speed: number
    }>
  >([])

  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 6 + 3,
      opacity: Math.random() * 0.6 + 0.3,
      speed: Math.random() * 0.5 + 0.1,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-gradient-to-br from-purple-400 to-blue-500 animate-float-pulse"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
            animationDuration: `${20 / particle.speed}s`,
            animationDelay: `${particle.id * 0.1}s`,
          }}
        />
      ))}
    </div>
  )
}

// Export all variants
export {
  FloatingParticles,
  GradientParticles,
  GlowingParticles,
  SparkleParticles,
  BubbleParticles,
  PulsingParticles,
}

// Default export
export default FloatingParticles

// Additional CSS animations (add to your global styles or component)
export const ParticleAnimations = () => (
  <style jsx global>{`
    @keyframes float {
      0%,
      100% {
        transform: translateY(0px) translateX(0px) rotate(0deg);
      }
      25% {
        transform: translateY(-20px) translateX(10px) rotate(90deg);
      }
      50% {
        transform: translateY(-10px) translateX(-10px) rotate(180deg);
      }
      75% {
        transform: translateY(-15px) translateX(5px) rotate(270deg);
      }
    }

    @keyframes float-spin {
      0%,
      100% {
        transform: translateY(0px) translateX(0px) rotate(0deg);
      }
      25% {
        transform: translateY(-20px) translateX(10px) rotate(180deg);
      }
      50% {
        transform: translateY(-10px) translateX(-10px) rotate(360deg);
      }
      75% {
        transform: translateY(-15px) translateX(5px) rotate(540deg);
      }
    }

    @keyframes float-pulse {
      0%,
      100% {
        transform: translateY(0px) scale(1);
      }
      25% {
        transform: translateY(-20px) scale(1.2);
      }
      50% {
        transform: translateY(-10px) scale(0.8);
      }
      75% {
        transform: translateY(-15px) scale(1.1);
      }
    }

    .animate-float {
      animation: float 20s ease-in-out infinite;
    }

    .animate-float-spin {
      animation: float-spin 25s linear infinite;
    }

    .animate-float-pulse {
      animation: float-pulse 18s ease-in-out infinite;
    }
  `}</style>
)
