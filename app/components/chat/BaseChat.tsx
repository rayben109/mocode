/*
 * @ts-nocheck
 * Preventing TS checks with files presented in the video for a better presentation.
 */
/*
 * app/components/chat/BaseChat.tsx
 *  This file is part of Bolt, an open-source project.
 */
import type { JSONValue, Message } from "ai"
import React, { type RefCallback, useEffect, useState } from "react"
import { ClientOnly } from "remix-utils/client-only"
import { Menu } from "~/components/sidebar/Menu.client"
import { Workbench } from "~/components/workbench/Workbench.client"
import { classNames } from "~/utils/classNames"
import { PROVIDER_LIST } from "~/utils/constants"
import { Messages } from "./Messages.client"
import { getApiKeysFromCookies } from "./APIKeyManager"
import Cookies from "js-cookie"
import * as Tooltip from "@radix-ui/react-tooltip"
import styles from "./BaseChat.module.scss"
import { ImportButtons } from "~/components/chat/chatExportAndImport/ImportButtons"
import { ExamplePrompts } from "~/components/chat/ExamplePrompts"
import GitCloneButton from "./GitCloneButton"
import type { ProviderInfo } from "~/types/model"
import StarterTemplates from "./StarterTemplates"
import type {
  ActionAlert,
  SupabaseAlert,
  DeployAlert,
  LlmErrorAlertType,
} from "~/types/actions"
import DeployChatAlert from "~/components/deploy/DeployAlert"
import ChatAlert from "./ChatAlert"
import type { ModelInfo } from "~/lib/modules/llm/types"
import ProgressCompilation from "./ProgressCompilation"
import type { ProgressAnnotation } from "~/types/context"
import { SupabaseChatAlert } from "~/components/chat/SupabaseAlert"
import { expoUrlAtom } from "~/lib/stores/qrCodeStore"
import { useStore } from "@nanostores/react"
import { StickToBottom, useStickToBottomContext } from "~/lib/hooks"
import { ChatBox } from "./ChatBox"
import type { DesignScheme } from "~/types/design-scheme"
import type { ElementInfo } from "~/components/workbench/Inspector"
import LlmErrorAlert from "./LLMApiAlert"

const TEXTAREA_MIN_HEIGHT = 76

interface BaseChatProps {
  textareaRef?: React.RefObject<HTMLTextAreaElement> | undefined
  messageRef?: RefCallback<HTMLDivElement> | undefined
  scrollRef?: RefCallback<HTMLDivElement> | undefined
  showChat?: boolean
  chatStarted?: boolean
  isStreaming?: boolean
  onStreamingChange?: (streaming: boolean) => void
  messages?: Message[]
  description?: string
  enhancingPrompt?: boolean
  promptEnhanced?: boolean
  input?: string
  model?: string
  setModel?: (model: string) => void
  provider?: ProviderInfo
  setProvider?: (provider: ProviderInfo) => void
  providerList?: ProviderInfo[]
  handleStop?: () => void
  sendMessage?: (event: React.UIEvent, messageInput?: string) => void
  handleInputChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void
  enhancePrompt?: () => void
  importChat?: (description: string, messages: Message[]) => Promise<void>
  exportChat?: () => void
  uploadedFiles?: File[]
  setUploadedFiles?: (files: File[]) => void
  imageDataList?: string[]
  setImageDataList?: (dataList: string[]) => void
  actionAlert?: ActionAlert
  clearAlert?: () => void
  supabaseAlert?: SupabaseAlert
  clearSupabaseAlert?: () => void
  deployAlert?: DeployAlert
  clearDeployAlert?: () => void
  llmErrorAlert?: LlmErrorAlertType
  clearLlmErrorAlert?: () => void
  data?: JSONValue[] | undefined
  chatMode?: "discuss" | "build"
  setChatMode?: (mode: "discuss" | "build") => void
  append?: (message: Message) => void
  designScheme?: DesignScheme
  setDesignScheme?: (scheme: DesignScheme) => void
  selectedElement?: ElementInfo | null
  setSelectedElement?: (element: ElementInfo | null) => void
  addToolResult?: ({
    toolCallId,
    result,
  }: {
    toolCallId: string
    result: any
  }) => void
}

// Floating particles component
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
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      opacity: Math.random() * 0.3 + 0.1,
      speed: Math.random() * 0.5 + 0.1,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-blue-400 animate-float"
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

// Grid background component
function GridBackground() {
  return (
    <div className="absolute inset-0 opacity-10">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/10 via-purple-900/10 to-gray-900/10" />
      <svg
        className="absolute inset-0 w-full h-full"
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
              stroke="rgba(59, 130, 246, 0.05)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  )
}

// Animated gradient orbs
function GradientOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-600/20 to-purple-600/20 to-orange-600/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute top-3/4 right-1/4 w-48 h-48 bg-gradient-to-r from-purple-600/15 to-orange-600/15 to-blue-600/15 rounded-full blur-3xl animate-pulse-slow animation-delay-2000" />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-gradient-to-r from-orange-600/15 to-blue-600/15 to-purple-600/15 rounded-full blur-3xl animate-pulse-slow animation-delay-4000" />
    </div>
  )
}

export const BaseChat = React.forwardRef<HTMLDivElement, BaseChatProps>(
  (
    {
      textareaRef,
      showChat = true,
      chatStarted = false,
      isStreaming = false,
      onStreamingChange,
      model,
      setModel,
      provider,
      setProvider,
      providerList,
      input = "",
      enhancingPrompt,
      handleInputChange,
      enhancePrompt,
      sendMessage,
      handleStop,
      importChat,
      exportChat,
      uploadedFiles = [],
      setUploadedFiles,
      imageDataList = [],
      setImageDataList,
      messages,
      actionAlert,
      clearAlert,
      deployAlert,
      clearDeployAlert,
      supabaseAlert,
      clearSupabaseAlert,
      llmErrorAlert,
      clearLlmErrorAlert,
      data,
      chatMode,
      setChatMode,
      append,
      designScheme,
      setDesignScheme,
      selectedElement,
      setSelectedElement,
      addToolResult = () => {
        throw new Error("addToolResult not implemented")
      },
    },
    ref
  ) => {
    const TEXTAREA_MAX_HEIGHT = chatStarted ? 400 : 200
    const [apiKeys, setApiKeys] = useState<Record<string, string>>(
      getApiKeysFromCookies()
    )
    const [modelList, setModelList] = useState<ModelInfo[]>([])
    const [isModelSettingsCollapsed, setIsModelSettingsCollapsed] =
      useState(false)
    const [isListening, setIsListening] = useState(false)
    const [recognition, setRecognition] = useState<SpeechRecognition | null>(
      null
    )
    const [isModelLoading, setIsModelLoading] = useState<string | undefined>(
      "all"
    )
    const [progressAnnotations, setProgressAnnotations] = useState<
      ProgressAnnotation[]
    >([])
    const expoUrl = useStore(expoUrlAtom)
    const [qrModalOpen, setQrModalOpen] = useState(false)
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
    const [contentLoaded, setContentLoaded] = useState(false)

    useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
        setMousePosition({ x: e.clientX, y: e.clientY })
      }

      window.addEventListener("mousemove", handleMouseMove)

      return () => window.removeEventListener("mousemove", handleMouseMove)
    }, [])

    useEffect(() => {
      setTimeout(() => setContentLoaded(true), 500)
    }, [])

    useEffect(() => {
      if (expoUrl) {
        setQrModalOpen(true)
      }
    }, [expoUrl])

    useEffect(() => {
      if (data) {
        const progressList = data.filter(
          (x) => typeof x === "object" && (x as any).type === "progress"
        ) as ProgressAnnotation[]
        setProgressAnnotations(progressList)
      }
    }, [data])

    useEffect(() => {
      onStreamingChange?.(isStreaming)
    }, [isStreaming, onStreamingChange])

    useEffect(() => {
      if (
        typeof window !== "undefined" &&
        ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)
      ) {
        const SpeechRecognition =
          window.SpeechRecognition || window.webkitSpeechRecognition
        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true

        recognition.onresult = (event) => {
          const transcript = Array.from(event.results)
            .map((result) => result[0])
            .map((result) => result.transcript)
            .join("")

          if (handleInputChange) {
            const syntheticEvent = {
              target: { value: transcript },
            } as React.ChangeEvent<HTMLTextAreaElement>
            handleInputChange(syntheticEvent)
          }
        }

        recognition.onerror = (event) => {
          console.error("Speech recognition error:", event.error)
          setIsListening(false)
        }

        setRecognition(recognition)
      }
    }, [])

    useEffect(() => {
      if (typeof window !== "undefined") {
        let parsedApiKeys: Record<string, string> | undefined = {}

        try {
          parsedApiKeys = getApiKeysFromCookies()
          setApiKeys(parsedApiKeys)
        } catch (error) {
          console.error("Error loading API keys from cookies:", error)
          Cookies.remove("apiKeys")
        }

        setIsModelLoading("all")
        fetch("/api/models")
          .then((response) => response.json())
          .then((data) => {
            const typedData = data as { modelList: ModelInfo[] }
            setModelList(typedData.modelList)
          })
          .catch((error) => {
            console.error("Error fetching model list:", error)
          })
          .finally(() => {
            setIsModelLoading(undefined)
          })
      }
    }, [providerList, provider])

    const onApiKeysChange = async (providerName: string, apiKey: string) => {
      const newApiKeys = { ...apiKeys, [providerName]: apiKey }
      setApiKeys(newApiKeys)
      Cookies.set("apiKeys", JSON.stringify(newApiKeys))

      setIsModelLoading(providerName)

      let providerModels: ModelInfo[] = []

      try {
        const response = await fetch(
          `/api/models/${encodeURIComponent(providerName)}`
        )
        const data = await response.json()
        providerModels = (data as { modelList: ModelInfo[] }).modelList
      } catch (error) {
        console.error("Error loading dynamic models for:", providerName, error)
      }

      // Only update models for the specific provider
      setModelList((prevModels) => {
        const otherModels = prevModels.filter(
          (model) => model.provider !== providerName
        )
        return [...otherModels, ...providerModels]
      })
      setIsModelLoading(undefined)
    }

    const startListening = () => {
      if (recognition) {
        recognition.start()
        setIsListening(true)
      }
    }

    const stopListening = () => {
      if (recognition) {
        recognition.stop()
        setIsListening(false)
      }
    }

    const handleSendMessage = (event: React.UIEvent, messageInput?: string) => {
      if (sendMessage) {
        sendMessage(event, messageInput)
        setSelectedElement?.(null)

        if (recognition) {
          recognition.abort() // Stop current recognition
          setIsListening(false)

          // Clear the input by triggering handleInputChange with empty value
          if (handleInputChange) {
            const syntheticEvent = {
              target: { value: "" },
            } as React.ChangeEvent<HTMLTextAreaElement>
            handleInputChange(syntheticEvent)
          }
        }
      }
    }

    const handleFileUpload = () => {
      const input = document.createElement("input")
      input.type = "file"
      input.accept = "image/*"

      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]

        if (file) {
          const reader = new FileReader()

          reader.onload = (e) => {
            const base64Image = e.target?.result as string
            setUploadedFiles?.([...uploadedFiles, file])
            setImageDataList?.([...imageDataList, base64Image])
          }
          reader.readAsDataURL(file)
        }
      }

      input.click()
    }

    const handlePaste = async (e: React.ClipboardEvent) => {
      const items = e.clipboardData?.items

      if (!items) {
        return
      }

      for (const item of items) {
        if (item.type.startsWith("image/")) {
          e.preventDefault()

          const file = item.getAsFile()

          if (file) {
            const reader = new FileReader()

            reader.onload = (e) => {
              const base64Image = e.target?.result as string
              setUploadedFiles?.([...uploadedFiles, file])
              setImageDataList?.([...imageDataList, base64Image])
            }
            reader.readAsDataURL(file)
          }

          break
        }
      }
    }

    const baseChat = (
      <div
        ref={ref}
        className={classNames(
          styles.BaseChat,
          "relative flex h-full w-full overflow-hidden bg-gray-900"
        )}
        data-chat-visible={showChat}
      >
        {/* Background Animations */}
        <GridBackground />
        <GradientOrbs />
        <FloatingParticles />

        {/* Mouse follow glow effect */}
        <div
          className="fixed inset-0 pointer-events-none transition-all duration-300 ease-out"
          style={{
            background: `radial-gradient(400px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59,130,246,0.08), transparent 40%)`,
          }}
        />

        <ClientOnly>{() => <Menu />}</ClientOnly>
        <div className="flex flex-col lg:flex-row overflow-y-auto w-full h-full">
          <div
            className={classNames(
              styles.Chat,
              "flex flex-col flex-grow lg:min-w-[var(--chat-min-width)] h-full"
            )}
          >
            {!chatStarted && (
              <div
                id="intro"
                className="mt-[16vh] max-w-4xl mx-auto text-center px-4 lg:px-0"
              >
                <h1 className="text-4xl lg:text-7xl font-bold mb-4 animate-fade-in">
                  Build with {""}
                  <span className="brand-gradient"> Mocode</span>
                </h1>
                <p
                  className="text-lg lg:text-xl text-gray-400 mb-8 animate-fade-in"
                  style={{ animationDelay: "0.5s" }}
                >
                  Create apps and websites by chatting with AI. Powered by
                  Mocode AI.
                </p>
                {contentLoaded && (
                  <div className="fade-in-up" style={{ animationDelay: "1s" }}>
                    <ChatBox
                      isModelSettingsCollapsed={isModelSettingsCollapsed}
                      setIsModelSettingsCollapsed={setIsModelSettingsCollapsed}
                      provider={provider}
                      setProvider={setProvider}
                      providerList={
                        providerList || (PROVIDER_LIST as ProviderInfo[])
                      }
                      model={model}
                      setModel={setModel}
                      modelList={modelList}
                      apiKeys={apiKeys}
                      isModelLoading={isModelLoading}
                      onApiKeysChange={onApiKeysChange}
                      uploadedFiles={uploadedFiles}
                      setUploadedFiles={setUploadedFiles}
                      imageDataList={imageDataList}
                      setImageDataList={setImageDataList}
                      textareaRef={textareaRef}
                      input={input}
                      handleInputChange={handleInputChange}
                      handlePaste={handlePaste}
                      TEXTAREA_MIN_HEIGHT={TEXTAREA_MIN_HEIGHT}
                      TEXTAREA_MAX_HEIGHT={TEXTAREA_MAX_HEIGHT}
                      isStreaming={isStreaming}
                      handleStop={handleStop}
                      handleSendMessage={handleSendMessage}
                      enhancingPrompt={enhancingPrompt}
                      enhancePrompt={enhancePrompt}
                      isListening={isListening}
                      startListening={startListening}
                      stopListening={stopListening}
                      chatStarted={chatStarted}
                      exportChat={exportChat}
                      qrModalOpen={qrModalOpen}
                      setQrModalOpen={setQrModalOpen}
                      handleFileUpload={handleFileUpload}
                      chatMode={chatMode}
                      setChatMode={setChatMode}
                      designScheme={designScheme}
                      setDesignScheme={setDesignScheme}
                      selectedElement={selectedElement}
                      setSelectedElement={setSelectedElement}
                    />
                  </div>
                )}
              </div>
            )}
            {contentLoaded && (
              <StickToBottom
                className={classNames("pt-6 px-2 sm:px-6 relative", {
                  "h-full flex flex-col modern-scrollbar overflow-x-hidden":
                    chatStarted,
                })}
                resize="smooth"
                initial="smooth"
              >
                <StickToBottom.Content className="flex flex-col gap-4 relative ">
                  <ClientOnly>
                    {() => {
                      return chatStarted ? (
                        <Messages
                          className="flex flex-col w-full flex-1 max-w-chat pb-4 mx-auto z-1"
                          messages={messages}
                          isStreaming={isStreaming}
                          append={append}
                          chatMode={chatMode}
                          setChatMode={setChatMode}
                          provider={provider}
                          model={model}
                          addToolResult={addToolResult}
                        />
                      ) : null
                    }}
                  </ClientOnly>
                  <ScrollToBottom />
                </StickToBottom.Content>
                <div
                  className={classNames(
                    "my-auto flex flex-col gap-2 w-full max-w-chat mx-auto z-prompt mb-6",
                    {
                      "sticky bottom-2": chatStarted,
                    }
                  )}
                >
                  <div className="flex flex-col gap-2">
                    {deployAlert && (
                      <DeployChatAlert
                        alert={deployAlert}
                        clearAlert={() => clearDeployAlert?.()}
                        postMessage={(message: string | undefined) => {
                          sendMessage?.({} as any, message)
                          clearSupabaseAlert?.()
                        }}
                      />
                    )}
                    {supabaseAlert && (
                      <SupabaseChatAlert
                        alert={supabaseAlert}
                        clearAlert={() => clearSupabaseAlert?.()}
                        postMessage={(message) => {
                          sendMessage?.({} as any, message)
                          clearSupabaseAlert?.()
                        }}
                      />
                    )}
                    {actionAlert && (
                      <ChatAlert
                        alert={actionAlert}
                        clearAlert={() => clearAlert?.()}
                        postMessage={(message) => {
                          sendMessage?.({} as any, message)
                          clearAlert?.()
                        }}
                      />
                    )}
                    {llmErrorAlert && (
                      <LlmErrorAlert
                        alert={llmErrorAlert}
                        clearAlert={() => clearLlmErrorAlert?.()}
                      />
                    )}
                  </div>
                  {/* {progressAnnotations && (
                    <ProgressCompilation data={progressAnnotations} />
                  )}
                  <ChatBox
                    isModelSettingsCollapsed={isModelSettingsCollapsed}
                    setIsModelSettingsCollapsed={setIsModelSettingsCollapsed}
                    provider={provider}
                    setProvider={setProvider}
                    providerList={
                      providerList || (PROVIDER_LIST as ProviderInfo[])
                    }
                    model={model}
                    setModel={setModel}
                    modelList={modelList}
                    apiKeys={apiKeys}
                    isModelLoading={isModelLoading}
                    onApiKeysChange={onApiKeysChange}
                    uploadedFiles={uploadedFiles}
                    setUploadedFiles={setUploadedFiles}
                    imageDataList={imageDataList}
                    setImageDataList={setImageDataList}
                    textareaRef={textareaRef}
                    input={input}
                    handleInputChange={handleInputChange}
                    handlePaste={handlePaste}
                    TEXTAREA_MIN_HEIGHT={TEXTAREA_MIN_HEIGHT}
                    TEXTAREA_MAX_HEIGHT={TEXTAREA_MAX_HEIGHT}
                    isStreaming={isStreaming}
                    handleStop={handleStop}
                    handleSendMessage={handleSendMessage}
                    enhancingPrompt={enhancingPrompt}
                    enhancePrompt={enhancePrompt}
                    isListening={isListening}
                    startListening={startListening}
                    stopListening={stopListening}
                    chatStarted={chatStarted}
                    exportChat={exportChat}
                    qrModalOpen={qrModalOpen}
                    setQrModalOpen={setQrModalOpen}
                    handleFileUpload={handleFileUpload}
                    chatMode={chatMode}
                    setChatMode={setChatMode}
                    designScheme={designScheme}
                    setDesignScheme={setDesignScheme}
                    selectedElement={selectedElement}
                    setSelectedElement={setSelectedElement}
                  /> */}
                </div>
              </StickToBottom>
            )}
            {contentLoaded && (
              <div className="flex flex-col justify-center">
                {!chatStarted && (
                  <div className="flex justify-center gap-2">
                    {ImportButtons(importChat)}
                    <GitCloneButton importChat={importChat} />
                  </div>
                )}
                <div className="flex flex-col gap-5">
                  {!chatStarted &&
                    ExamplePrompts((event, messageInput) => {
                      if (isStreaming) {
                        handleStop?.()
                        return
                      }

                      handleSendMessage?.(event, messageInput)
                    })}
                  {!chatStarted && <StarterTemplates />}
                </div>
              </div>
            )}
          </div>
          <ClientOnly>
            {() => (
              <Workbench
                chatStarted={chatStarted}
                isStreaming={isStreaming}
                setSelectedElement={setSelectedElement}
              />
            )}
          </ClientOnly>
        </div>
      </div>
    )

    return (
      <Tooltip.Provider delayDuration={200}>
        <style jsx global>{`
          @keyframes float {
            0%,
            100% {
              transform: translateY(0px) rotate(0deg);
            }
            33% {
              transform: translateY(-15px) rotate(120deg);
            }
            66% {
              transform: translateY(-8px) rotate(240deg);
            }
          }

          @keyframes pulse-slow {
            0%,
            100% {
              opacity: 0.2;
              transform: scale(1);
            }
            50% {
              opacity: 0.4;
              transform: scale(1.05);
            }
          }

          @keyframes shimmer {
            0% {
              background-position: -200% 0;
            }
            100% {
              background-position: 200% 0;
            }
          }

          @keyframes glow {
            0%,
            100% {
              box-shadow:
                0 0 15px rgba(59, 130, 246, 0.2),
                0 0 30px rgba(147, 51, 234, 0.4),
                0 0 45px rgba(59, 130, 246, 0.2);
            }
            50% {
              box-shadow:
                0 0 20px rgba(147, 51, 234, 0.6),
                0 0 35px rgba(59, 130, 246, 0.5),
                0 0 50px rgba(147, 51, 234, 0.3);
            }
          }

          @keyframes blink {
            0%,
            50% {
              opacity: 1;
            }
            51%,
            100% {
              opacity: 0;
            }
          }

          @keyframes slideInFromLeft {
            0% {
              transform: translateX(-100%);
              opacity: 0;
            }
            100% {
              transform: translateX(0);
              opacity: 1;
            }
          }

          @keyframes fadeInUp {
            0% {
              transform: translateY(20px);
              opacity: 0;
            }
            100% {
              transform: translateY(0);
              opacity: 1;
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
                0 0 30px rgba(147, 51, 234, 0.4),
                0 0 45px rgba(59, 130, 246, 0.3);
            }
            50% {
              text-shadow:
                0 0 20px rgba(147, 51, 234, 0.7),
                0 0 35px rgba(59, 130, 246, 0.5),
                0 0 50px rgba(147, 51, 234, 0.4);
            }
          }

          @keyframes scaleIn {
            0% {
              transform: scale(0.9);
              opacity: 0;
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }

          @keyframes scroll-x {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(-50%);
            }
          }

          .animate-float {
            animation: float 15s ease-in-out infinite;
          }

          .animate-pulse-slow {
            animation: pulse-slow 6s ease-in-out infinite;
          }

          .animate-scroll-x {
            animation: scroll-x 40s linear infinite;
          }

          .animation-delay-200 {
            animation-delay: 0.2s;
          }
          .animation-delay-400 {
            animation-delay: 0.4s;
          }
          .animation-delay-2000 {
            animation-delay: 2s;
          }
          .animation-delay-4000 {
            animation-delay: 4s;
          }

          .shimmer-text {
            background: linear-gradient(
              90deg,
              #ffffff 25%,
              #60a5fa 50%,
              #ffffff 75%
            );
            background-size: 200% 100%;
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            animation: shimmer 3s ease-in-out infinite;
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

          .glow-box {
            animation: glow 4s ease-in-out infinite;
          }

          .typing-cursor {
            animation: blink 1s infinite;
          }

          .slide-in {
            animation: slideInFromLeft 0.6s ease-out;
          }

          .fade-in-up {
            animation: fadeInUp 0.5s ease-out;
          }

          .scale-in {
            animation: scaleIn 0.6s ease-out;
          }
        `}</style>
        {baseChat}
      </Tooltip.Provider>
    )
  }
)

function ScrollToBottom() {
  const { isAtBottom, scrollToBottom } = useStickToBottomContext()

  return (
    !isAtBottom && (
      <>
        <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-bolt-elements-background-depth-1 to-transparent h-20 z-10" />
        <button
          className="sticky z-50 bottom-0 left-0 right-0 text-4xl rounded-lg px-1.5 py-0.5 flex items-center justify-center mx-auto gap-2 bg-bolt-elements-background-depth-2 border border-bolt-elements-borderColor text-bolt-elements-textPrimary text-sm"
          onClick={() => scrollToBottom()}
        >
          Go to last message
          <span className="i-ph:arrow-down animate-bounce" />
        </button>
      </>
    )
  )
}
