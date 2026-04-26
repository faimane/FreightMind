import { useState, useCallback } from 'react'
import {
  Theme,
  getStoredTheme,
  toggleTheme as toggle,
} from '../lib/theme'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getStoredTheme)

  const toggleTheme = useCallback(() => {
    const next = toggle()
    setTheme(next)
  }, [])

  return { theme, toggleTheme }
}
