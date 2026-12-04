// @vitest-environment node
import { initialTheme, THEMES } from './useTheme.js';

describe('initialTheme fora do navegador (pré-renderização)', () => {
  it('não quebra sem window/document e devolve o tema claro', () => {
    expect(typeof document).toBe('undefined');
    expect(initialTheme()).toBe(THEMES.light);
  });
});
