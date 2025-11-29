// app/components/chat/ChatBox.tsx
import React, { useState, useEffect } from "react"
import { ClientOnly } from "remix-utils/client-only"
import { classNames } from "~/utils/classNames"
import { PROVIDER_LIST } from "~/utils/constants"
import { ModelSelector } from "~/components/chat/ModelSelector"
import { APIKeyManager } from "./APIKeyManager"
import { LOCAL_PROVIDERS } from "~/lib/stores/settings"
import FilePreview from "./FilePreview"
import { ScreenshotStateManager } from "./ScreenshotStateManager"
import { SendButton } from "./SendButton.client"
import { IconButton } from "~/components/ui/IconButton"
import { toast } from "react-toastify"
import { SupabaseConnection } from "./SupabaseConnection"
import { ExpoQrModal } from "~/components/workbench/ExpoQrModal"
import styles from "./BaseChat.module.scss"
import type { ProviderInfo } from "~/types/model"
import type { DesignScheme } from "~/types/design-scheme"
import type { ElementInfo } from "~/components/workbench/Inspector"
import {
  Sparkles,
  ChevronDown,
  ChevronRight,
  MessageSquare,
} from "lucide-react"

interface ChatBoxProps {
  isModelSettingsCollapsed: boolean
  setIsModelSettingsCollapsed: (collapsed: boolean) => void
  provider: any
  providerList: any[]
  modelList: any[]
  apiKeys: Record<string, string>
  isModelLoading: string | undefined
  onApiKeysChange: (providerName: string, apiKey: string) => void
  uploadedFiles: File[]
  imageDataList: string[]
  textareaRef: React.RefObject<HTMLTextAreaElement> | undefined
  input: string
  handlePaste: (e: React.ClipboardEvent) => void
  TEXTAREA_MIN_HEIGHT: number
  TEXTAREA_MAX_HEIGHT: number
  isStreaming: boolean
  handleSendMessage: (event: React.UIEvent, messageInput?: string) => void
  isListening: boolean
  startListening: () => void
  stopListening: () => void
  chatStarted: boolean
  exportChat?: () => void
  qrModalOpen: boolean
  setQrModalOpen: (open: boolean) => void
  handleFileUpload: () => void
  setProvider?: ((provider: ProviderInfo) => void) | undefined
  model?: string | undefined
  setModel?: ((model: string) => void) | undefined
  setUploadedFiles?: ((files: File[]) => void) | undefined
  setImageDataList?: ((dataList: string[]) => void) | undefined
  handleInputChange?:
    | ((event: React.ChangeEvent<HTMLTextAreaElement>) => void)
    | undefined
  handleStop?: (() => void) | undefined
  enhancingPrompt?: boolean | undefined
  enhancePrompt?: (() => void) | undefined
  chatMode?: "discuss" | "build"
  setChatMode?: (mode: "discuss" | "build") => void
  designScheme?: DesignScheme
  setDesignScheme?: (scheme: DesignScheme) => void
  selectedElement?: ElementInfo | null
  setSelectedElement?: ((element: ElementInfo | null) => void) | undefined
}

export const ChatBox: React.FC<ChatBoxProps> = (props) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener("mousemove", handleMouseMove)

    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  return (
    <div
      className={classNames(
        "relative bg-gradient-to-br from-blue-200/20 via-purple-200/20 to-orange-200/20 backdrop-blur-lg p-4 rounded-2xl border border-gray-300/50 w-full max-w-2xl mx-auto z-prompt shadow-2xl hover:shadow-blue-500/20 transition-all duration-300"
      )}
    >
      {/* Mouse follow glow effect */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-300 ease-out rounded-xl"
        style={{
          background: `radial-gradient(300px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59,130,246,0.08), transparent 40%)`,
        }}
      />

      <svg className={classNames(styles.PromptEffectContainer)}>
        <defs>
          <linearGradient
            id="line-gradient"
            x1="20%"
            y1="0%"
            x2="-14%"
            y2="10%"
            gradientUnits="userSpaceOnUse"
            gradientTransform="rotate(-45)"
          >
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0%"></stop>
            <stop offset="40%" stopColor="#8b5cf6" stopOpacity="80%"></stop>
            <stop offset="50%" stopColor="#8b5cf6" stopOpacity="80%"></stop>
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0%"></stop>
          </linearGradient>
          <linearGradient id="shine-gradient">
            <stop offset="0%" stopColor="white" stopOpacity="0%"></stop>
            <stop offset="40%" stopColor="#ffffff" stopOpacity="80%"></stop>
            <stop offset="50%" stopColor="#ffffff" stopOpacity="80%"></stop>
            <stop offset="100%" stopColor="white" stopOpacity="0%"></stop>
          </linearGradient>
        </defs>
        <rect
          className={classNames(styles.PromptEffectLine)}
          pathLength="100"
          strokeLinecap="round"
        ></rect>
        <rect
          className={classNames(styles.PromptShine)}
          x="48"
          y="24"
          width="70"
          height="1"
        ></rect>
      </svg>

      <div>
        <ClientOnly>
          {() => (
            <div className={props.isModelSettingsCollapsed ? "hidden" : ""}>
              <ModelSelector
                key={props.provider?.name + ":" + props.modelList.length}
                model={props.model}
                setModel={props.setModel}
                modelList={props.modelList}
                provider={props.provider}
                setProvider={props.setProvider}
                providerList={
                  props.providerList || (PROVIDER_LIST as ProviderInfo[])
                }
                apiKeys={props.apiKeys}
                modelLoading={props.isModelLoading}
              />
              {(props.providerList || []).length > 0 &&
                props.provider &&
                (!LOCAL_PROVIDERS.includes(props.provider.name) ||
                  "OpenAILike") && (
                  <APIKeyManager
                    provider={props.provider}
                    apiKey={props.apiKeys[props.provider.name] || ""}
                    setApiKey={(key) => {
                      props.onApiKeysChange(props.provider.name, key)
                    }}
                  />
                )}
            </div>
          )}
        </ClientOnly>
      </div>

      <FilePreview
        files={props.uploadedFiles}
        imageDataList={props.imageDataList}
        onRemove={(index) => {
          props.setUploadedFiles?.(
            props.uploadedFiles.filter((_, i) => i !== index)
          )
          props.setImageDataList?.(
            props.imageDataList.filter((_, i) => i !== index)
          )
        }}
      />

      <ClientOnly>
        {() => (
          <ScreenshotStateManager
            setUploadedFiles={props.setUploadedFiles}
            setImageDataList={props.setImageDataList}
            uploadedFiles={props.uploadedFiles}
            imageDataList={props.imageDataList}
          />
        )}
      </ClientOnly>

      {props.selectedElement && (
        <div className="flex mx-1.5 gap-2 items-center justify-between rounded-lg rounded-b-none border border-b-none border-gray-300 text-gray-900 py-1 px-2.5 font-medium text-xs bg-gray-100/50">
          <div className="flex gap-2 items-center lowercase">
            <code className="bg-blue-600 rounded px-1.5 py-1 mr-0.5 text-white">
              {props?.selectedElement?.tagName}
            </code>
            selected for inspection
          </div>
          <button
            className="bg-transparent text-blue-400 hover:text-blue-300 transition-colors"
            onClick={() => props.setSelectedElement?.(null)}
          >
            Clear
          </button>
        </div>
      )}

      <div
        className={classNames(
          "relative shadow-xs border border-gray-700 backdrop-blur rounded-lg bg-gray-800/30"
        )}
      >
        <textarea
          ref={props.textareaRef}
          className={classNames(
            "w-full pl-4 pt-4 pr-16 outline-none resize-none text-gray-900 placeholder-gray-400 bg-transparent text-sm",
            "transition-all duration-200 rounded-lg",
            "hover:border-blue-500 focus:border-blue-500"
          )}
          onDragEnter={(e) => {
            e.preventDefault()
            e.currentTarget.style.border = "2px solid #3b82f6"
          }}
          onDragOver={(e) => {
            e.preventDefault()
            e.currentTarget.style.border = "2px solid #3b82f6"
          }}
          onDragLeave={(e) => {
            e.preventDefault()
            e.currentTarget.style.border = "1px solid #374151"
          }}
          onDrop={(e) => {
            e.preventDefault()
            e.currentTarget.style.border = "1px solid #374151"

            const files = Array.from(e.dataTransfer.files)
            files.forEach((file) => {
              if (file.type.startsWith("image/")) {
                const reader = new FileReader()

                reader.onload = (e) => {
                  const base64Image = e.target?.result as string
                  props.setUploadedFiles?.([...props.uploadedFiles, file])
                  props.setImageDataList?.([
                    ...props.imageDataList,
                    base64Image,
                  ])
                }
                reader.readAsDataURL(file)
              }
            })
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              if (event.shiftKey) {
                return
              }

              event.preventDefault()

              if (props.isStreaming) {
                props.handleStop?.()
                return
              }

              if (event.nativeEvent.isComposing) {
                return
              }

              props.handleSendMessage?.(event)
            }
          }}
          value={props.input}
          onChange={(event) => {
            props.handleInputChange?.(event)
          }}
          onPaste={props.handlePaste}
          style={{
            minHeight: props.TEXTAREA_MIN_HEIGHT,
            maxHeight: props.TEXTAREA_MAX_HEIGHT,
          }}
          placeholder="Ask Moccode to create a dashboard"
          translate="no"
        />

        <ClientOnly>
          {() => (
            <SendButton
              show={
                props.input.length > 0 ||
                props.isStreaming ||
                props.uploadedFiles.length > 0
              }
              isStreaming={props.isStreaming}
              disabled={!props.providerList || props.providerList.length === 0}
              onClick={(event) => {
                if (props.isStreaming) {
                  props.handleStop?.()
                  return
                }

                if (props.input.length > 0 || props.uploadedFiles.length > 0) {
                  props.handleSendMessage?.(event)
                }
              }}
            />
          )}
        </ClientOnly>

        <div className="flex justify-between items-center text-sm p-4 pt-2">
          <div className="flex gap-2 items-center">
            <IconButton
              title="Attach file"
              className="transition-all hover:bg-gray-200/50 text-gray-600 hover:text-gray-900"
              onClick={() => props.handleFileUpload()}
            >
              <span className="text-lg font-bold">+</span>
            </IconButton>

            <IconButton
              title="Enhance prompt"
              disabled={props.input.length === 0 || props.enhancingPrompt}
              className={classNames(
                "transition-all hover:bg-gray-200/50 text-gray-600 hover:text-gray-900",
                props.enhancingPrompt ? "opacity-100" : ""
              )}
              onClick={() => {
                props.enhancePrompt?.()
                toast.success("Prompt enhanced!")
              }}
            >
              {props.enhancingPrompt ? (
                <div className="i-svg-spinners:90-ring-with-bg text-blue-400 text-xl animate-spin"></div>
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
            </IconButton>

            {props.chatStarted && (
              <IconButton
                title="Discuss"
                className={classNames(
                  "transition-all flex items-center gap-1 px-2 py-1 rounded-md",
                  props.chatMode === "discuss"
                    ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                    : "bg-gray-700/50 text-gray-400 border border-gray-600/30 hover:bg-gray-600/50"
                )}
                onClick={() => {
                  props.setChatMode?.(
                    props.chatMode === "discuss" ? "build" : "discuss"
                  )
                }}
              >
                <MessageSquare className="w-4 h-4" />
                {props.chatMode === "discuss" ? (
                  <span className="text-xs">Discuss</span>
                ) : (
                  <></>
                )}
              </IconButton>
            )}

            <IconButton
              title="Model Settings"
              className={classNames(
                "transition-all flex items-center gap-1 px-2 py-1 rounded-md",
                props.isModelSettingsCollapsed
                  ? "bg-blue-200/30 text-blue-600 border border-blue-300/50"
                  : "bg-gray-200/50 text-gray-600 border border-gray-300/50 hover:bg-gray-300/50"
              )}
              onClick={() =>
                props.setIsModelSettingsCollapsed(
                  !props.isModelSettingsCollapsed
                )
              }
              disabled={!props.providerList || props.providerList.length === 0}
            >
              {props.isModelSettingsCollapsed ? (
                <>
                  <ChevronRight className="w-4 h-4" />
                  <span className="text-xs">{props.model}</span>
                </>
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </IconButton>
          </div>

          {props.input.length > 3 && (
            <div className="text-xs text-gray-500">
              Use{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-gray-700 text-gray-300">
                Shift
              </kbd>{" "}
              +{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-gray-700 text-gray-300">
                Return
              </kbd>{" "}
              for new line
            </div>
          )}

          <SupabaseConnection />
          <ExpoQrModal
            open={props.qrModalOpen}
            onClose={() => props.setQrModalOpen(false)}
          />
        </div>
      </div>

      <style>{`
        @keyframes glow {
          0%, 100% { 
            box-shadow: 0 0 15px rgba(59, 130, 246, 0.2), 
                        0 0 30px rgba(147, 51, 234, 0.4), 
                        0 0 45px rgba(59, 130, 246, 0.2); 
          }
          50% { 
            box-shadow: 0 0 20px rgba(147, 51, 234, 0.6), 
                        0 0 35px rgba(59, 130, 246, 0.5), 
                        0 0 50px rgba(147, 51, 234, 0.3); 
          }
        }

        .glow-box {
          animation: glow 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
