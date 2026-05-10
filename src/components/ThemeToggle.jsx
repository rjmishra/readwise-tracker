import { Sun, Moon } from 'lucide-react';
import useThemeStore from '../store/useThemeStore';

const ThemeToggle = ({ compact = false }) => {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={`flex items-center justify-center rounded-lg transition-colors ${
        compact
          ? 'p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          : 'p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
      }`}
    >
      {isDark
        ? <Sun className="w-4 h-4" aria-hidden="true" />
        : <Moon className="w-4 h-4" aria-hidden="true" />
      }
    </button>
  );
};

export default ThemeToggle;