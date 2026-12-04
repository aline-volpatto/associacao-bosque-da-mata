import { THEMES, useTheme } from '../../hooks/useTheme.js';
import './ThemeToggle.css';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === THEMES.dark;

  return (
    <button type="button" className="theme-toggle" aria-pressed={isDark} onClick={toggleTheme}>
      <span aria-hidden="true">{isDark ? '☾' : '☀'}</span>
      Tema escuro
    </button>
  );
}
