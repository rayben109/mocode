// app/components/header/Header.tsx
import { useStore } from "@nanostores/react"
import { ClientOnly } from "remix-utils/client-only"
import { chatStore } from "~/lib/stores/chat"
import { classNames } from "~/utils/classNames"
import { HeaderActionButtons } from "./HeaderActionButtons.client"
import { ChatDescription } from "~/lib/persistence/ChatDescription.client"
import { useEffect, useState } from "react"
import { Sparkles, Menu, ChevronDown } from "lucide-react"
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
        "flex items-center justify-between px-4 sm:px-6 h-[var(--header-height)] backdrop-blur-md transition-all duration-300 sticky top-0 z-50 border-b",
        {
          "bg-white/80 border-white/20 shadow-sm": scrolled || chat.started,
          "bg-white/60 border-white/10": !scrolled && !chat.started,
        }
      )}
    >
      {/* Mouse follow glow effect - only on non-started state */}
      {!chat.started && (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background: `radial-gradient(400px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(139, 92, 246, 0.06), transparent 60%)`,
          }}
        />
      )}

      {/* Left side - Logo */}
      <div className="flex items-center gap-3 sm:gap-4 z-10 flex-shrink-0">
        {/* Mobile menu button - only show when chat started */}
        {chat.started && (
          <button className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
        )}

        <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group">
          {/* Mocode Logo Icon */}
          <div className="relative w-8 h-8 sm:w-9 sm:h-9 flex-shrink-0">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <Sparkles
                className="w-4 h-4 sm:w-5 sm:h-5 text-white"
                strokeWidth={2.5}
              />
            </div>
          </div>

          {/* Mocode Text Logo */}
          <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent hidden sm:block">
            mocode
          </span>
        </Link>

        {/* Navigation links - only show when chat not started */}
        {!chat.started && (
          <nav className="hidden lg:flex items-center gap-6 ml-8">
            <button className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
              Solutions <ChevronDown className="w-4 h-4" />
            </button>
            <Link
              to="/enterprise"
              className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
            >
              Enterprise
            </Link>
            <Link
              to="/pricing"
              className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
            >
              Pricing
            </Link>
            <Link
              to="/community"
              className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
            >
              Community
            </Link>
          </nav>
        )}
      </div>

      {/* Center - Chat Description (only when chat started) */}
      {chat.started && (
        <div className="flex-1 px-4 max-w-md mx-auto hidden md:block">
          <ClientOnly>
            {() => (
              <div className="truncate text-center">
                <ChatDescription />
              </div>
            )}
          </ClientOnly>
        </div>
      )}

      {/* Right side - Actions & User */}
      <div className="flex items-center gap-2 sm:gap-3 z-10">
        {/* Header action buttons when chat started */}
        {chat.started && (
          <ClientOnly>
            {() => (
              <div className="hidden sm:flex items-center gap-2">
                <HeaderActionButtons chatStarted={chat.started} />
              </div>
            )}
          </ClientOnly>
        )}

        {/* Auth section */}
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
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 sm:px-4 sm:py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-100"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="px-3 py-1.5 sm:px-5 sm:py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 rounded-lg transition-all shadow-sm hover:shadow-md"
                >
                  Get started
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      <style jsx global>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-4px);
          }
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </header>
  )
}
