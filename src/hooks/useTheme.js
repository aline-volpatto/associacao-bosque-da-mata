import { useCallback, useSyncExternalStore } from 'react';

// Mesma chave e valores de public/theme-init.js, que aplica o tema antes do React carregar.
export const THEME_STORAGE_KEY = 'tema';
export const THEMES = Object.freeze({ light: 'claro', dark: 'escuro' });

const isTheme = (value) => value === THEMES.light || value === THEMES.dark;

function readStoredTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

function systemTheme() {
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return prefersDark ? THEMES.dark : THEMES.light;
}

// Fora do navegador (pré-renderização em Node) não há document/window: devolve o tema claro, neutro.
export function initialTheme() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return THEMES.light;
  const applied = document.documentElement.dataset.theme;
  if (isTheme(applied)) return applied;
  const stored = readStoredTheme();
  return isTheme(stored) ? stored : systemTheme();
}

// Componentes que usam o tema são avisados quando ele muda.
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// No HTML pré-renderizado o tema é sempre o claro (o servidor não conhece a escolha do visitante).
// Na hidratação o React usa este mesmo valor e só depois troca pelo tema real do navegador,
// sem diferença entre o HTML do servidor e o do cliente (hydration mismatch).
const serverTheme = () => THEMES.light;

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sem localStorage (modo privado, bloqueio): o tema vale só para esta visita.
  }
  listeners.forEach((listener) => listener());
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, initialTheme, serverTheme);

  const toggleTheme = useCallback(() => {
    applyTheme(theme === THEMES.dark ? THEMES.light : THEMES.dark);
  }, [theme]);

  return { theme, toggleTheme };
}
