import { normalizeText, pluralize, slugify } from './text.js';

it('normalizeText remove acentos e espaços das pontas', () => expect(normalizeText('  Ação ')).toBe('acao'));
it('slugify gera slug seguro', () => expect(slugify('Aulas Particulares & Reforço!')).toBe('aulas-particulares-reforco'));
it('normalizeText lida com nulo', () => expect(normalizeText(null)).toBe(''));
it('pluralize usa o singular para 1 e o plural para 0', () => {
  expect(pluralize(1, 'resultado', 'resultados')).toBe('1 resultado');
  expect(pluralize(0, 'resultado', 'resultados')).toBe('0 resultados');
});
