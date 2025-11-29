import { globSync } from "fast-glob"
import fs from "node:fs/promises"
import { basename } from "node:path"
import {
  defineConfig,
  presetIcons,
  presetUno,
  transformerDirectives,
} from "unocss"

const iconPaths = globSync("./icons/*.svg")

const collectionName = "mocode"

const customIconCollection = iconPaths.reduce(
  (acc, iconPath) => {
    const [iconName] = basename(iconPath).split(".")

    acc[collectionName] ??= {}
    acc[collectionName][iconName] = async () => fs.readFile(iconPath, "utf8")

    return acc
  },
  {} as Record<string, Record<string, () => Promise<string>>>
)

const BASE_COLORS = {
  white: "#FFFFFF",
  black: "#000000",
  gray: {
    50: "#FAFAFA",
    100: "#F5F5F5",
    200: "#E5E5E5",
    300: "#D4D4D4",
    400: "#A3A3A3",
    500: "#737373",
    600: "#525252",
    700: "#404040",
    800: "#262626",
    900: "#171717",
    950: "#0A0A0A",
  },
  // Mocode Primary Purple
  purple: {
    50: "#FAF5FF",
    100: "#F3E8FF",
    200: "#E9D5FF",
    300: "#D8B4FE",
    400: "#C084FC",
    500: "#A855F7", // Main purple
    600: "#9333EA",
    700: "#7E22CE",
    800: "#6B21A8",
    900: "#581C87",
    950: "#3B0764",
  },
  // Mocode Primary Blue
  blue: {
    50: "#EFF6FF",
    100: "#DBEAFE",
    200: "#BFDBFE",
    300: "#93C5FD",
    400: "#60A5FA",
    500: "#3B82F6", // Main blue
    600: "#2563EB",
    700: "#1D4ED8",
    800: "#1E40AF",
    900: "#1E3A8A",
    950: "#172554",
  },
  // Mocode Accent Cyan
  cyan: {
    50: "#ECFEFF",
    100: "#CFFAFE",
    200: "#A5F3FC",
    300: "#67E8F9",
    400: "#22D3EE",
    500: "#06B6D4",
    600: "#0891B2",
    700: "#0E7490",
    800: "#155E75",
    900: "#164E63",
    950: "#083344",
  },
  green: {
    50: "#F0FDF4",
    100: "#DCFCE7",
    200: "#BBF7D0",
    300: "#86EFAC",
    400: "#4ADE80",
    500: "#22C55E",
    600: "#16A34A",
    700: "#15803D",
    800: "#166534",
    900: "#14532D",
    950: "#052E16",
  },
  orange: {
    50: "#FFF7ED",
    100: "#FFEDD5",
    200: "#FED7AA",
    300: "#FDBA74",
    400: "#FB923C",
    500: "#F97316",
    600: "#EA580C",
    700: "#C2410C",
    800: "#9A3412",
    900: "#7C2D12",
    950: "#431407",
  },
  red: {
    50: "#FEF2F2",
    100: "#FEE2E2",
    200: "#FECACA",
    300: "#FCA5A5",
    400: "#F87171",
    500: "#EF4444",
    600: "#DC2626",
    700: "#B91C1C",
    800: "#991B1B",
    900: "#7F1D1D",
    950: "#450A0A",
  },
}

const COLOR_PRIMITIVES = {
  ...BASE_COLORS,
  // Mocode brand colors
  primary: BASE_COLORS.purple,
  secondary: BASE_COLORS.blue,
  accent: BASE_COLORS.cyan,
  alpha: {
    white: generateAlphaPalette(BASE_COLORS.white),
    black: generateAlphaPalette(BASE_COLORS.black),
    gray: generateAlphaPalette(BASE_COLORS.gray[900]),
    purple: generateAlphaPalette(BASE_COLORS.purple[500]),
    blue: generateAlphaPalette(BASE_COLORS.blue[500]),
    cyan: generateAlphaPalette(BASE_COLORS.cyan[500]),
    red: generateAlphaPalette(BASE_COLORS.red[500]),
  },
}

export default defineConfig({
  safelist: [
    ...Object.keys(customIconCollection[collectionName] || {}).map(
      (x) => `i-mocode:${x}`
    ),
  ],
  shortcuts: {
    // Easing
    "mocode-ease-cubic-bezier": "ease-[cubic-bezier(0.4,0,0.2,1)]",

    // Transitions
    "transition-theme":
      "transition-[background-color,border-color,color] duration-150 mocode-ease-cubic-bezier",
    "transition-all-smooth":
      "transition-all duration-300 mocode-ease-cubic-bezier",

    // Gradients
    "gradient-mocode":
      "bg-gradient-to-r from-purple-600 via-purple-500 to-blue-600",
    "gradient-mocode-hover":
      "hover:from-purple-700 hover:via-purple-600 hover:to-blue-700",
    "text-gradient-mocode":
      "bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent",

    // Glassmorphism
    "glass-mocode": "bg-white/70 backdrop-blur-xl border border-white/20",
    "glass-mocode-strong":
      "bg-white/80 backdrop-blur-md border border-white/30",

    // Buttons
    "btn-primary":
      "px-5 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 font-medium transition-all shadow-sm hover:shadow-md",
    "btn-secondary":
      "px-5 py-2.5 bg-white text-gray-900 rounded-lg hover:bg-gray-50 font-medium transition-all shadow-sm border border-gray-200",
    "btn-gradient":
      "px-5 py-2.5 gradient-mocode text-white rounded-lg gradient-mocode-hover font-medium transition-all shadow-md hover:shadow-lg",

    // Components
    kdb: "bg-mocode-elements-code-background text-mocode-elements-code-text py-1 px-1.5 rounded-md",
    "max-w-chat": "max-w-[var(--chat-max-width)]",
    "card-mocode":
      "glass-mocode rounded-2xl shadow-xl hover:shadow-2xl transition-all-smooth",

    // Input styles
    "input-mocode":
      "w-full px-4 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all outline-none",
  },
  rules: [["b", {}]],
  theme: {
    colors: {
      ...COLOR_PRIMITIVES,
      mocode: {
        elements: {
          borderColor: "var(--mocode-elements-borderColor)",
          borderColorActive: "var(--mocode-elements-borderColorActive)",
          background: {
            depth: {
              1: "var(--mocode-elements-bg-depth-1)",
              2: "var(--mocode-elements-bg-depth-2)",
              3: "var(--mocode-elements-bg-depth-3)",
              4: "var(--mocode-elements-bg-depth-4)",
            },
          },
          textPrimary: "var(--mocode-elements-textPrimary)",
          textSecondary: "var(--mocode-elements-textSecondary)",
          textTertiary: "var(--mocode-elements-textTertiary)",
          code: {
            background: "var(--mocode-elements-code-background)",
            text: "var(--mocode-elements-code-text)",
          },
          button: {
            primary: {
              background: "var(--mocode-elements-button-primary-background)",
              backgroundHover:
                "var(--mocode-elements-button-primary-backgroundHover)",
              text: "var(--mocode-elements-button-primary-text)",
            },
            secondary: {
              background: "var(--mocode-elements-button-secondary-background)",
              backgroundHover:
                "var(--mocode-elements-button-secondary-backgroundHover)",
              text: "var(--mocode-elements-button-secondary-text)",
            },
            danger: {
              background: "var(--mocode-elements-button-danger-background)",
              backgroundHover:
                "var(--mocode-elements-button-danger-backgroundHover)",
              text: "var(--mocode-elements-button-danger-text)",
            },
            gradient: {
              background: "var(--mocode-elements-button-gradient-background)",
              backgroundHover:
                "var(--mocode-elements-button-gradient-backgroundHover)",
              text: "var(--mocode-elements-button-gradient-text)",
            },
          },
          item: {
            contentDefault: "var(--mocode-elements-item-contentDefault)",
            contentActive: "var(--mocode-elements-item-contentActive)",
            contentAccent: "var(--mocode-elements-item-contentAccent)",
            contentDanger: "var(--mocode-elements-item-contentDanger)",
            backgroundDefault: "var(--mocode-elements-item-backgroundDefault)",
            backgroundActive: "var(--mocode-elements-item-backgroundActive)",
            backgroundAccent: "var(--mocode-elements-item-backgroundAccent)",
            backgroundDanger: "var(--mocode-elements-item-backgroundDanger)",
          },
          actions: {
            background: "var(--mocode-elements-actions-background)",
            code: {
              background: "var(--mocode-elements-actions-code-background)",
            },
          },
          artifacts: {
            background: "var(--mocode-elements-artifacts-background)",
            backgroundHover: "var(--mocode-elements-artifacts-backgroundHover)",
            borderColor: "var(--mocode-elements-artifacts-borderColor)",
            inlineCode: {
              background:
                "var(--mocode-elements-artifacts-inlineCode-background)",
              text: "var(--mocode-elements-artifacts-inlineCode-text)",
            },
          },
          messages: {
            background: "var(--mocode-elements-messages-background)",
            linkColor: "var(--mocode-elements-messages-linkColor)",
            code: {
              background: "var(--mocode-elements-messages-code-background)",
            },
            inlineCode: {
              background:
                "var(--mocode-elements-messages-inlineCode-background)",
              text: "var(--mocode-elements-messages-inlineCode-text)",
            },
          },
          icon: {
            success: "var(--mocode-elements-icon-success)",
            error: "var(--mocode-elements-icon-error)",
            primary: "var(--mocode-elements-icon-primary)",
            secondary: "var(--mocode-elements-icon-secondary)",
            tertiary: "var(--mocode-elements-icon-tertiary)",
          },
          preview: {
            addressBar: {
              background:
                "var(--mocode-elements-preview-addressBar-background)",
              backgroundHover:
                "var(--mocode-elements-preview-addressBar-backgroundHover)",
              backgroundActive:
                "var(--mocode-elements-preview-addressBar-backgroundActive)",
              text: "var(--mocode-elements-preview-addressBar-text)",
              textActive:
                "var(--mocode-elements-preview-addressBar-textActive)",
            },
          },
          terminals: {
            background: "var(--mocode-elements-terminals-background)",
            buttonBackground:
              "var(--mocode-elements-terminals-buttonBackground)",
          },
          dividerColor: "var(--mocode-elements-dividerColor)",
          loader: {
            background: "var(--mocode-elements-loader-background)",
            progress: "var(--mocode-elements-loader-progress)",
          },
          prompt: {
            background: "var(--mocode-elements-prompt-background)",
          },
          sidebar: {
            dropdownShadow: "var(--mocode-elements-sidebar-dropdownShadow)",
            buttonBackgroundDefault:
              "var(--mocode-elements-sidebar-buttonBackgroundDefault)",
            buttonBackgroundHover:
              "var(--mocode-elements-sidebar-buttonBackgroundHover)",
            buttonText: "var(--mocode-elements-sidebar-buttonText)",
          },
          cta: {
            background: "var(--mocode-elements-cta-background)",
            text: "var(--mocode-elements-cta-text)",
          },
        },
      },
    },
  },
  transformers: [transformerDirectives()],
  presets: [
    presetUno({
      dark: {
        light: '[data-theme="light"]',
        dark: '[data-theme="dark"]',
      },
    }),
    presetIcons({
      warn: true,
      collections: {
        ...customIconCollection,
      },
      unit: "em",
    }),
  ],
})

/**
 * Generates an alpha palette for a given hex color.
 */
function generateAlphaPalette(hex: string) {
  return [1, 2, 3, 4, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].reduce(
    (acc, opacity) => {
      const alpha = Math.round((opacity / 100) * 255)
        .toString(16)
        .padStart(2, "0")

      acc[opacity] = `${hex}${alpha}`

      return acc
    },
    {} as Record<number, string>
  )
}
