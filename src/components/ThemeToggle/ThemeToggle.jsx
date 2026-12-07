import { THEMES, useTheme } from '../../hooks/useTheme.js';
import './ThemeToggle.css';

const SunIcon = () => (
  <svg className="theme-toggle__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg className="theme-toggle__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === THEMES.dark;

  return (
    // Texto e ícone dizem para onde o clique leva. Sem aria-pressed: o nome do botão já muda.
    <button type="button" className="theme-toggle" onClick={toggleTheme}>
      {isDark ? <SunIcon /> : <MoonIcon />}
      {isDark ? 'Tema claro' : 'Tema escuro'}
    </button>
  );
}
