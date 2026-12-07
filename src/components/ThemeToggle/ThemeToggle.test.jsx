import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ThemeToggle from './ThemeToggle.jsx';

const themeInitCode = readFileSync(resolve('public/theme-init.js'), 'utf8');

function mockSystemPrefersDark(prefersDark) {
  window.matchMedia = vi.fn((query) => ({
    matches: prefersDark && query === '(prefers-color-scheme: dark)',
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

function breakLocalStorage() {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('localStorage indisponível');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('localStorage indisponível');
  });
}

// Executa public/theme-init.js como o navegador faria no <head>, antes do React.
function runThemeInit() {
  runInNewContext(themeInitCode, { window, document, localStorage });
}

const getToggle = () => screen.getByRole('button', { name: 'Tema escuro' });
const appliedTheme = () => document.documentElement.dataset.theme;

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  mockSystemPrefersDark(false);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('theme-init.js (antes do React, evita flash)', () => {
  it('sem escolha salva, segue a preferência escura do sistema', () => {
    mockSystemPrefersDark(true);
    runThemeInit();
    expect(appliedTheme()).toBe('escuro');
  });

  it('sem escolha salva, segue a preferência clara do sistema', () => {
    runThemeInit();
    expect(appliedTheme()).toBe('claro');
  });

  it('a escolha salva vence a preferência do sistema', () => {
    mockSystemPrefersDark(true);
    localStorage.setItem('tema', 'claro');
    runThemeInit();
    expect(appliedTheme()).toBe('claro');
  });

  it('ignora valor salvo inválido', () => {
    localStorage.setItem('tema', '<script>');
    mockSystemPrefersDark(true);
    runThemeInit();
    expect(appliedTheme()).toBe('escuro');
  });

  it('não quebra com localStorage indisponível', () => {
    breakLocalStorage();
    mockSystemPrefersDark(true);
    expect(runThemeInit).not.toThrow();
    expect(appliedTheme()).toBe('escuro');
  });
});

describe('ThemeToggle', () => {
  it('tem nome acessível, estado e ícone decorativo', () => {
    render(<ThemeToggle />);
    const button = getToggle();
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    const icon = button.querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('focusable', 'false');
    expect(icon).not.toHaveAttribute('style');
  });

  it('sem preferência salva, segue prefers-color-scheme', () => {
    mockSystemPrefersDark(true);
    render(<ThemeToggle />);
    expect(getToggle()).toHaveAttribute('aria-pressed', 'true');
  });

  it('respeita o tema já aplicado pelo theme-init.js', () => {
    document.documentElement.dataset.theme = 'escuro';
    render(<ThemeToggle />);
    expect(getToggle()).toHaveAttribute('aria-pressed', 'true');
  });

  it('alterna o tema e persiste a escolha', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(getToggle());
    expect(getToggle()).toHaveAttribute('aria-pressed', 'true');
    expect(appliedTheme()).toBe('escuro');
    expect(localStorage.getItem('tema')).toBe('escuro');

    await user.click(getToggle());
    expect(getToggle()).toHaveAttribute('aria-pressed', 'false');
    expect(appliedTheme()).toBe('claro');
    expect(localStorage.getItem('tema')).toBe('claro');
  });

  it('a escolha salva vale na próxima visita', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<ThemeToggle />);
    await user.click(getToggle());
    unmount();

    delete document.documentElement.dataset.theme;
    runThemeInit();
    render(<ThemeToggle />);
    expect(appliedTheme()).toBe('escuro');
    expect(getToggle()).toHaveAttribute('aria-pressed', 'true');
  });

  it('hidrata o HTML pré-renderizado sem diferença e depois mostra o tema real', async () => {
    document.documentElement.dataset.theme = 'escuro';

    // O HTML do servidor sai sempre no tema claro, mesmo que o navegador esteja no escuro.
    const html = renderToString(<ThemeToggle />);
    expect(html).toContain('aria-pressed="false"');

    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.append(container);
    const recoverableErrors = [];
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    let root;
    await act(async () => {
      root = hydrateRoot(container, <ThemeToggle />, {
        onRecoverableError: (error) => recoverableErrors.push(error),
      });
    });

    expect(recoverableErrors).toEqual([]);
    expect(consoleError).not.toHaveBeenCalled();
    expect(within(container).getByRole('button', { name: 'Tema escuro' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    act(() => root.unmount());
    container.remove();
  });

  it('localStorage indisponível não quebra: alterna só nesta visita', async () => {
    breakLocalStorage();
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(getToggle());
    expect(getToggle()).toHaveAttribute('aria-pressed', 'true');
    expect(appliedTheme()).toBe('escuro');
  });
});
