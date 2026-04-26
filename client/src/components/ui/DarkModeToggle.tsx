import { useEffect, useState } from "react";
import { FiSun, FiMoon } from "react-icons/fi";

function applyTheme(isDark: boolean) {
  const html = document.documentElement;
  html.classList.toggle("dark", isDark);
  html.classList.toggle("light-theme", !isDark);
  document.body.style.backgroundColor = isDark ? "#050D1A" : "#F0F4F8";
}

export default function DarkModeToggle() {
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const isDark = stored === "light" ? false : true;
    setDarkMode(isDark);
    applyTheme(isDark);
  }, []);

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    applyTheme(newMode);
    localStorage.setItem("theme", newMode ? "dark" : "light");
  };

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 text-gray-700 dark:text-gray-200 hover:border-neon-primary dark:hover:border-neon-primary"
      title="Toggle Dark Mode"
    >
      {darkMode ? (
        <FiSun className="text-lg text-yellow-500" />
      ) : (
        <FiMoon className="text-lg text-neon-primary" />
      )}
      <span className="font-medium">{darkMode ? "Light" : "Dark"}</span>
    </button>
  );
}
