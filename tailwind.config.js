/** @type {import('tailwindcss').Config} */
// SL redesign tokens.
// Colour roles: primary (sky) = interactive, pillar colours = the five service groups,
// accent (fuchsia) = brand gradient only, dark (slate) = surfaces and text.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1', // light-mode text and button fill: 5.9:1 on white
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        accent: {
          50: '#fdf4ff',
          100: '#fae8ff',
          200: '#f5d0fe',
          300: '#f0abfc',
          400: '#e879f9',
          500: '#d946ef',
          600: '#c026d3',
          700: '#a21caf',
          800: '#86198f',
          900: '#701a75',
          950: '#4a044e',
        },
        dark: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569', // light-mode secondary text: 7.6:1 on white
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
        // The five service pillars. `ink` is the text-safe shade for light mode (>= 4.5:1 on white),
        // `glow` the shade for dark mode (>= 7:1 on dark-950).
        web: { DEFAULT: '#f97316', ink: '#c2410c', glow: '#fb923c' },
        ai: { DEFAULT: '#3b82f6', ink: '#1d4ed8', glow: '#60a5fa' },
        cloud: { DEFAULT: '#22c55e', ink: '#15803d', glow: '#4ade80' },
        security: { DEFAULT: '#a855f7', ink: '#7e22ce', glow: '#c084fc' },
        hardware: { DEFAULT: '#ec4899', ink: '#be185d', glow: '#f472b6' },
      },
      fontFamily: {
        // Self-hosted variable fonts (see main.jsx).
        sans: ['Inter Variable', 'system-ui', 'sans-serif'],
        display: ['Lexend Variable', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono Variable', 'monospace'],
      },
      fontSize: {
        // Display scale (Lexend). Line heights tighten as size grows.
        'display-sm': ['2.375rem', { lineHeight: '1.1', letterSpacing: '-0.02em' }], // 38
        'display-md': ['3rem', { lineHeight: '1.05', letterSpacing: '-0.025em' }], // 48
        'display-lg': ['3.75rem', { lineHeight: '1.02', letterSpacing: '-0.03em' }], // 60
        'display-xl': ['4.75rem', { lineHeight: '0.98', letterSpacing: '-0.035em' }], // 76
        'display-2xl': ['6rem', { lineHeight: '0.95', letterSpacing: '-0.04em' }], // 96
        lead: ['1.1875rem', { lineHeight: '1.6' }], // 19
      },
      borderRadius: {
        // Radius follows hierarchy: chips 8, controls full pill, cards 24, panels 32.
        chip: '0.5rem',
        card: '1.5rem',
        panel: '2rem',
      },
      boxShadow: {
        card: '0 1px 0 0 rgb(255 255 255 / 0.04) inset, 0 24px 48px -24px rgb(2 6 23 / 0.35)',
        lift: '0 1px 0 0 rgb(255 255 255 / 0.06) inset, 0 32px 64px -28px rgb(2 6 23 / 0.5)',
        glow: '0 0 0 1px rgb(56 189 248 / 0.35), 0 12px 40px -12px rgb(56 189 248 / 0.55)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out-soft': 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
      maxWidth: {
        prose: '68ch',
      },
      keyframes: {
        sheen: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        'page-in': {
          from: { opacity: '0' },
        },
      },
      animation: {
        sheen: 'sheen 8s linear infinite',
        // "backwards", not "both": once it ends nothing stays applied, so the page is not left as its own layer.
        'page-in': 'page-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards',
      },
    },
  },
  plugins: [],
}
