export type Theme = 'dark' | 'light'

export function getStoredTheme(): Theme {
  try {
    const t = localStorage.getItem('fm-theme')
    if (t === 'light' || t === 'dark') return t
  } catch {}
  return 'dark'
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement

  if (theme === 'dark') {
    root.classList.add('dark')
    root.classList.remove('light')
    document.body.style.backgroundColor = '#050D1A'
  } else {
    root.classList.remove('dark')
    root.classList.add('light')
    document.body.style.backgroundColor = '#F8FAFC'
  }

  try {
    localStorage.setItem('fm-theme', theme)
  } catch {}
}

export function toggleTheme(): Theme {
  const current = getStoredTheme()
  const next: Theme = current === 'dark' ? 'light' : 'dark'
  applyTheme(next)
  return next
}
