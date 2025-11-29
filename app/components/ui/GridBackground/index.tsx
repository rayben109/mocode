// Enhanced Grid background component with multiple variants

// Basic Grid Background (Original Enhanced)
function GridBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/50 to-cyan-50/40" />

      {/* Grid pattern */}
      <svg
        className="absolute inset-0 w-full h-full opacity-40"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(139, 92, 246, 0.3)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  )
}

// Dot Grid Background
function DotGridBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/40 via-purple-50/40 to-cyan-50/30" />

      <svg
        className="absolute inset-0 w-full h-full opacity-50"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="dot-grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1.5" fill="rgba(139, 92, 246, 0.5)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dot-grid)" />
      </svg>
    </div>
  )
}

// Animated Grid with Glow
function AnimatedGridBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/50 to-cyan-50/40" />

      {/* Grid with subtle animation */}
      <svg
        className="absolute inset-0 w-full h-full opacity-45"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="animated-grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="url(#grid-gradient)"
              strokeWidth="1"
            />
          </pattern>

          <linearGradient
            id="grid-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="rgba(139, 92, 246, 0.4)" />
            <stop offset="50%" stopColor="rgba(59, 130, 246, 0.35)" />
            <stop offset="100%" stopColor="rgba(6, 182, 212, 0.3)" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#animated-grid)" />
      </svg>

      {/* Animated gradient overlay */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.15) 0%, transparent 50%)",
          animation: "pulse-glow 8s ease-in-out infinite",
        }}
      />

      <style jsx>{`
        @keyframes pulse-glow {
          0%,
          100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.05);
          }
        }
      `}</style>
    </div>
  )
}

// Hexagon Grid Background
function HexagonGridBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/40 via-purple-50/40 to-cyan-50/30" />

      <svg
        className="absolute inset-0 w-full h-full opacity-35"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="hexagon-grid"
            width="56"
            height="100"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M28 0 L56 25 L56 75 L28 100 L0 75 L0 25 Z"
              fill="none"
              stroke="rgba(139, 92, 246, 0.4)"
              strokeWidth="1.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hexagon-grid)" />
      </svg>
    </div>
  )
}

// Circuit Board Pattern
function CircuitGridBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/45 via-purple-50/45 to-cyan-50/35" />

      <svg
        className="absolute inset-0 w-full h-full opacity-40"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="circuit-grid"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            {/* Horizontal lines */}
            <path
              d="M 0 20 L 80 20"
              stroke="rgba(139, 92, 246, 0.35)"
              strokeWidth="1.5"
            />
            <path
              d="M 0 60 L 80 60"
              stroke="rgba(59, 130, 246, 0.35)"
              strokeWidth="1.5"
            />

            {/* Vertical lines */}
            <path
              d="M 20 0 L 20 80"
              stroke="rgba(139, 92, 246, 0.35)"
              strokeWidth="1.5"
            />
            <path
              d="M 60 0 L 60 80"
              stroke="rgba(59, 130, 246, 0.35)"
              strokeWidth="1.5"
            />

            {/* Connection nodes */}
            <circle cx="20" cy="20" r="3" fill="rgba(139, 92, 246, 0.5)" />
            <circle cx="60" cy="20" r="3" fill="rgba(59, 130, 246, 0.5)" />
            <circle cx="20" cy="60" r="3" fill="rgba(59, 130, 246, 0.5)" />
            <circle cx="60" cy="60" r="3" fill="rgba(6, 182, 212, 0.5)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#circuit-grid)" />
      </svg>
    </div>
  )
}

// Diagonal Lines Background
function DiagonalLinesBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-purple-50/30 to-cyan-50/20" />

      <svg
        className="absolute inset-0 w-full h-full opacity-15"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="diagonal-lines"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="40"
              stroke="rgba(139, 92, 246, 0.2)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#diagonal-lines)" />
      </svg>
    </div>
  )
}

// Export all variants
export {
  GridBackground,
  DotGridBackground,
  AnimatedGridBackground,
  HexagonGridBackground,
  CircuitGridBackground,
  DiagonalLinesBackground,
}

// Default export
export default GridBackground
