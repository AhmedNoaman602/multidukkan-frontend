import defaultColors from 'tailwindcss/colors'

const rgb = (hex) => hex.slice(1).match(/../g).map(h => parseInt(h, 16)).join(' ')
const GRAY_SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

// Grey and off-white themes: dark pages use the light end (50–400) of each palette for
// coloured text. On light pages those shades read from variables that point at the dark end.
const TINTED = ['slate', 'red', 'orange', 'amber', 'yellow', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple']
const LIGHT_SWAP = { 50: 900, 100: 800, 200: 800, 300: 700, 400: 700 }
// Grey pages are darker than off-white ones, so coloured text goes deeper to reach 4.5:1.
const GREY_SWAP = { 50: 900, 100: 900, 200: 900, 300: 900, 400: 900 }

const swapTints = (swap) => Object.fromEntries(TINTED.flatMap(name =>
  Object.entries(swap).map(([from, to]) => [`--${name}-${from}`, rgb(defaultColors[name][to])])))

const tinted = Object.fromEntries(TINTED.map(name => [name, {
  ...defaultColors[name],
  ...Object.fromEntries(Object.keys(LIGHT_SWAP).map(shade =>
    [shade, `rgb(var(--${name}-${shade}, ${rgb(defaultColors[name][shade])}) / <alpha-value>)`])),
}]))

// Surfaces that keep their original colours whatever the theme: paper (print pages,
// statement sheet), the dark login screens (.keep-dark) and solid
// coloured buttons, whose white text and light sub-text must stay as they are.
const PAPER = ['.keep-dark', '.bg-white']
const SOLID = ['blue-500', 'blue-600', 'blue-700', 'red-500', 'red-600', 'red-700', 'green-500', 'green-600', 'green-700',
  'emerald-500', 'emerald-600', 'purple-500', 'purple-600', 'purple-700', 'violet-500', 'indigo-500', 'teal-500', 'teal-600',
  'teal-700', 'cyan-500', 'orange-500', 'orange-600', 'orange-700', 'amber-500', 'yellow-500']
  .flatMap(c => [`.bg-${c}`, `.hover\\:bg-${c}:hover`])

function themeIslands({ addBase }) {
  const originalColours = {
    ...Object.fromEntries(GRAY_SHADES.map(s => [`--gray-${s}`, rgb(defaultColors.gray[s])])),
    ...Object.fromEntries(TINTED.flatMap(name => Object.keys(LIGHT_SWAP).map(s => [`--${name}-${s}`, 'initial']))),
    '--text-white': 'initial',
  }
  addBase({
    ':root.theme-light': swapTints(LIGHT_SWAP),
    ':root.theme-grey': swapTints(GREY_SWAP),
    [`:root:is(.theme-grey, .theme-light) :is(${[...PAPER, ...SOLID].join(', ')})`]: originalColours,
  })
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Every gray shade reads a CSS variable, so a theme class on <html> can repaint
        // the whole app (src/index.css). <alpha-value> keeps forms like gray-800/50 working.
        gray: Object.fromEntries(
          GRAY_SHADES.map(shade => [shade, `rgb(var(--gray-${shade}) / <alpha-value>)`]),
        ),
        ...tinted,
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      // Only text: bg-white stays white (paper), text-white turns near-black in grey and off-white.
      textColor: {
        white: 'rgb(var(--text-white, 255 255 255) / <alpha-value>)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      animation: {
        'blob': 'blob 15s infinite',
        'blob-slow': 'blob 20s infinite',
        'blob-slower': 'blob 25s infinite',
        'aurora': 'aurora 18s ease infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        aurora: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate"), themeIslands],
}
