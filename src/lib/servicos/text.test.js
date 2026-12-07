import { expect, it } from 'vitest';
import { normalizeText, pluralize, slugify } from './text.js';

it('normalizeText remove acentos e espaços', () => expect(normalizeText('  Ação ')).toBe('acao'));
it('slugify gera slug seguro', () => expect(slugify('Aulas Particulares & Reforço!')).toBe('aulas-particulares-reforco'));
it('normalizeText lida com nulo', () => expect(normalizeText(null)).toBe(''));
it('pluralize', () => {
  expect(pluralize(1, 'resultado', 'resultados')).toBe('1 resultado');
  expect(pluralize(0, 'resultado', 'resultados')).toBe('0 resultados');
});
