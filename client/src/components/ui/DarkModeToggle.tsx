import { useTheme } from '../../contexts/ThemeContext';

export default function DarkModeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-200 text-gray-200"
      style={{ borderColor: 'var(--theme-border)', backgroundColor: 'transparent', color: 'var(--theme-text)' }}
      title="Toggle Theme"
    >
      <span>{theme === 'dark' ? '🌙' : '☀️'}</span>
      <span className="font-medium">{theme === 'dark' ? 'Dark' : 'Light'}</span>
    </button>
  );
}
