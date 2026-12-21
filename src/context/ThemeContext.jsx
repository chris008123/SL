import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()

// Dark is the default. A visitor's own choice is kept under this key, written only when they
// use the theme switch. (The old site saved "theme" on every first visit, so it is not a choice.)
// index.html reads the same key before the first paint, so keep the two in step.
const STORAGE_KEY = 'sl-theme'

function readSavedTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // storage blocked (some private modes): fall back to the default
  }
}

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => readSavedTheme() !== 'light')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  const toggleTheme = () => {
    const next = !darkMode
    setDarkMode(next)
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light')
    } catch {
      // storage blocked: the switch still works for this visit
    }
  }

  return (
    <ThemeContext.Provider value={{ darkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
