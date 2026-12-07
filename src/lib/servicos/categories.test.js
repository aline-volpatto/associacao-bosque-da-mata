import { expect, it } from 'vitest';
import { groupByInitial } from './categories.js';

it('agrupa por letra inicial ignorando acentos', () => {
  const groups = groupByInitial([{ nome: 'Acupuntura' }, { nome: 'Árbitro' }, { nome: 'Banho' }]);
  expect(groups.map(([letter, items]) => [letter, items.length])).toEqual([
    ['A', 2],
    ['B', 1],
  ]);
});
