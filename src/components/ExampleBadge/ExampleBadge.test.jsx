import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { expectNoA11yViolations } from '../../test/a11y.js';
import ExampleBadge from './ExampleBadge.jsx';

const read = (path) => readFileSync(resolve(path), 'utf8');
const baseCss = read('src/styles/base.css');
const badgeCss = read('src/components/ExampleBadge/ExampleBadge.css');

const THEMES = {
  claro: ":root,\n[data-theme='claro']",
  escuro: "[data-theme='escuro']",
};

function themeTokens(selector) {
  const start = baseCss.indexOf(`${selector} {`);
  const block = baseCss.slice(start, baseCss.indexOf('}', start));
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

// Token usado numa propriedade do .example-badge, ex.: "color: var(--color-primary-strong)".
function badgeToken(property) {
  const match = badgeCss.match(new RegExp(`\\n\\s*${property}:\\s*var\\((--[\\w-]+)\\)`));
  return match[1];
}

// Contraste WCAG 2.x entre duas cores hexadecimais (#rrggbb).
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const linear = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrast(foreground, background) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

describe('ExampleBadge', () => {
  it('mostra o texto "Exemplo" por padrão', () => {
    render(<ExampleBadge />);
    expect(screen.getByText('Exemplo')).toHaveClass('example-badge');
  });

  it('aceita outro rótulo, como "Texto provisório"', () => {
    render(<ExampleBadge label="Texto provisório" />);
    expect(screen.getByText('Texto provisório')).toBeInTheDocument();
    expect(screen.queryByText('Exemplo')).not.toBeInTheDocument();
  });

  it('soma a classe extra sem perder a classe do selo', () => {
    render(<ExampleBadge className="card__badge" />);
    expect(screen.getByText('Exemplo')).toHaveClass('example-badge', 'card__badge');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(<ExampleBadge />);
    await expectNoA11yViolations(container);
  });

  it.each(Object.entries(THEMES))('tem contraste AA (≥ 4,5:1) no tema %s', (_, selector) => {
    const tokens = themeTokens(selector);
    const ratio = contrast(tokens[badgeToken('color')], tokens[badgeToken('background')]);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});
