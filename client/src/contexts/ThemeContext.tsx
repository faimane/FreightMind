import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Theme = 'dark' | 'light'

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {}
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('fm-theme')
      return (saved as Theme) || 'dark'
    } catch { return 'dark' }
  })

  useEffect(() => {
    const root = document.documentElement
    const body = document.body

    if (theme === 'light') {
      root.classList.add('light-theme')
      root.classList.remove('dark')
      body.style.backgroundColor = '#F8FAFC'
      body.style.color = '#0B1629'
    } else {
      root.classList.remove('light-theme')
      root.classList.add('dark')
      body.style.backgroundColor = '#050D1A'
      body.style.color = '#FFFFFF'
    }

    try {
      localStorage.setItem('fm-theme', theme)
    } catch {}
  }, [theme])

  useEffect(() => {
    const root = document.documentElement
    const saved = localStorage.getItem('fm-theme')
    if (saved === 'light') {
      root.classList.add('light-theme')
      root.classList.remove('dark')
    } else {
      root.classList.add('dark')
      root.classList.remove('light-theme')
    }
  }, [])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
