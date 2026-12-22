import { ID_MAX_LENGTH, ID_PATTERN, isValidId } from './id.js';

describe('isValidId (regra única de id)', () => {
  it.each(['1', '42', 'a', 'joao-silva', 'a1', '0-9', 'x'.repeat(ID_MAX_LENGTH)])('aceita %j', (id) => {
    expect(isValidId(id)).toBe(true);
  });

  it.each([
    ['vazio', ''],
    ['maiúscula', 'A1'],
    ['sublinhado', 'a_1'],
    ['hífen no começo', '-a'],
    ['hífen no fim', 'a-'],
    ['hífen duplicado', 'a--b'],
    ['barra', 'a/b'],
    ['ponto-ponto', '../1'],
    ['espaço', 'a b'],
    ['acento', 'á'],
    ['quebra de linha no fim', 'a\n'],
    ['longo demais', 'x'.repeat(ID_MAX_LENGTH + 1)],
    ['número (não é texto)', 1],
    ['nulo', null],
    ['indefinido', undefined],
  ])('rejeita %s', (_, id) => {
    expect(isValidId(id)).toBe(false);
  });

  it('ID_PATTERN é a mesma regra usada para nomes de pasta', () => {
    expect(ID_PATTERN.test('abc-1')).toBe(true);
    expect(ID_PATTERN.test('ABC')).toBe(false);
  });
});
