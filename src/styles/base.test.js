import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(path), 'utf8');
const base = read('src/styles/base.css');
const reference = read('brand/referencia/styles.css');

// Extrai as variáveis CSS de um bloco de tema, ex.: "[data-theme='escuro'] { ... }".
function themeTokens(css, selector) {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

describe('tokens da identidade visual', () => {
  it.each([":root,\n[data-theme='claro']", "[data-theme='escuro']"])('são idênticos à referência em %s', (selector) => {
    const tokens = themeTokens(base, selector);
    expect(Object.keys(tokens).length).toBeGreaterThan(10);
    expect(tokens).toEqual(themeTokens(reference, selector));
  });

  it('carrega Marcellus e Cinzel 500/600 sem negrito sintético', () => {
    expect(base).toContain("@import '@fontsource/marcellus/400.css';");
    expect(base).toContain("@import '@fontsource/cinzel/500.css';");
    expect(base).toContain("@import '@fontsource/cinzel/600.css';");
    expect(base).toContain('font-synthesis-weight: none');
  });
});
