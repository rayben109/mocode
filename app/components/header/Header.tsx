// app/components/header/Header.tsx
import { useStore } from "@nanostores/react"
import { ClientOnly } from "remix-utils/client-only"
import { chatStore } from "~/lib/stores/chat"
import { classNames } from "~/utils/classNames"
import { HeaderActionButtons } from "./HeaderActionButtons.client"
import { ChatDescription } from "~/lib/persistence/ChatDescription.client"
import { useEffect, useState } from "react"
import { Sparkles } from "lucide-react"
import { NavUser } from "./NavUser"
import { Link } from "@remix-run/react"
import { useAuth } from "~/lib/hooks/useAuth"

export function Header() {
  const chat = useStore(chatStore)
  const [scrolled, setScrolled] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const { user, loading } = useAuth()
  const isAuthenticated = !!user

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)

    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener("mousemove", handleMouseMove)

    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  return (
    <header
      className={classNames(
        "flex items-center px-4 border-b h-[var(--header-height)] backdrop-blur-sm transition-all duration-300 sticky top-0 z-50",
        {
          "bg-white/80 border-gray-200 shadow-lg": scrolled || chat.started,
          "bg-transparent border-transparent": !scrolled && !chat.started,
        }
      )}
    >
      {/* Mouse follow glow effect */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-300 ease-out"
        style={{
          background: `radial-gradient(300px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59,130,246,0.08), transparent 40%)`,
        }}
      />

      <div className="flex items-center gap-2 z-logo cursor-pointer group flex-shrink-0">
        <div className="i-ph:sidebar-simple-duotone text-xl text-gray-600 group-hover:text-gray-900 transition-colors" />
        <a href="/" className="text-2xl font-semibold flex items-center">
          <span className="brand-gradient text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-1 sm:gap-2">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 animate-pulse" />
            Mocode
            <span className="text-white bg-blue-600 px-1.5 py-0.5 rounded-md text-xs sm:text-sm ml-1 sm:ml-2 animate-pulse-slow">
              AI
            </span>
          </span>
        </a>
      </div>

      {chat.started && (
        <>
          <span className="flex-1 px-4 truncate text-center text-gray-200">
            <ClientOnly>{() => <ChatDescription />}</ClientOnly>
          </span>
          <ClientOnly>
            {() => (
              <div className="flex items-center gap-2">
                <HeaderActionButtons chatStarted={chat.started} />
              </div>
            )}
          </ClientOnly>
        </>
      )}

      {/* User menu or auth buttons on the right side */}
      <div className="ml-auto">
        {!loading && (
          <>
            {isAuthenticated ? (
              <NavUser
                user={{
                  name:
                    user?.displayName || user?.email?.split("@")[0] || "User",
                  email: user?.email || "user@example.com",
                  avatar: user?.photoURL || "/avatar-placeholder.png",
                }}
              />
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link
                  to="/login"
                  className="px-2 py-1 sm:px-3 sm:py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-2 py-1 sm:px-3 sm:py-1.5 text-xs font-medium text-blue-600 bg-white hover:bg-gray-100 border border-blue-600 rounded-md transition-colors whitespace-nowrap"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      <style jsx global>{`
        @keyframes pulse-slow {
          0%,
          100% {
            opacity: 0.8;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.05);
          }
        }

        @keyframes gradientShift {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes brandGlow {
          0%,
          100% {
            text-shadow:
              0 0 15px rgba(59, 130, 246, 0.6),
              0 0 30px rgba(128, 10, 239, 0.4),
              0 0 45px rgba(59, 130, 246, 0.3);
          }
          50% {
            text-shadow:
              0 0 20px rgba(147, 51, 234, 0.7),
              0 0 35px rgba(59, 130, 246, 0.5),
              0 0 50px rgba(171, 89, 248, 0.4);
          }
        }

        .brand-gradient {
          background: linear-gradient(
            45deg,
            #3b82f6,
            #8b5cf6,
            #06b6d4,
            #3b82f6,
            #8b5cf6
          );
          background-size: 300% 300%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation:
            gradientShift 4s ease-in-out infinite,
            brandGlow 3s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
      `}</style>
    </header>
  )
}