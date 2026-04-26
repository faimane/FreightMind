import { useTheme } from '../../hooks/useTheme'

export default function DarkModeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      style={{
        background: 'transparent',
        border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: '20px',
        padding: '6px 14px',
        cursor: 'pointer',
        color: theme === 'dark' ? '#FFFFFF' : '#0B1629',
        fontSize: '13px',
        fontWeight: '500',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.2s ease',
        whiteSpace: 'nowrap',
      }}
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
    </button>
  )
}
