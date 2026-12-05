import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { expectNoA11yViolations } from '../../test/a11y.js';
import ExampleBadge from './ExampleBadge.jsx';

const read = (path) => readFileSync(resolve(path), 'utf8');
const baseCss = read('src/styles/base.css');
const badgeCss = read('src/components/ExampleBadge/ExampleBadge.css');
const noticeCss = read('src/components/ExampleFormNotice/ExampleFormNotice.css');

const THEMES = {
  claro: ":root,\n[data-theme='claro']",
  escuro: "[data-theme='escuro']",
};

function themeTokens(selector) {
  const start = baseCss.indexOf(`${selector} {`);
  const block = baseCss.slice(start, baseCss.indexOf('}', start));
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

// Token usado numa propriedade de uma regra, ex.: ".example-badge" → "color: var(--color-primary-strong)".
function ruleToken(css, selector, property) {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf('}', start));
  return block.match(new RegExp(`\\n\\s*${property}:\\s*var\\((--[\\w-]+)\\)`))[1];
}

// Caixas com texto que precisam de contraste AA: o selo e a mensagem pós-envio.
const TEXT_BOXES = [
  ['selo', badgeCss, '.example-badge'],
  ['mensagem pós-envio', noticeCss, '.example-submit-status'],
];

const CASES = TEXT_BOXES.flatMap(([name, css, selector]) =>
  Object.entries(THEMES).map(([theme, themeSelector]) => [name, theme, css, selector, themeSelector]),
);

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

});

describe('contraste AA (≥ 4,5:1) das caixas de exemplo', () => {
  it.each(CASES)('%s no tema %s', (_, __, css, selector, themeSelector) => {
    const tokens = themeTokens(themeSelector);
    const ratio = contrast(tokens[ruleToken(css, selector, 'color')], tokens[ruleToken(css, selector, 'background')]);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});
