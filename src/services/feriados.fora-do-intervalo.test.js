import { getFeriados } from './feriados.js';

describe('getFeriados fora dos anos cadastrados', () => {
  it.each([2025, 2028])('devolve lista vazia, sem erro, para %i (só 2026 e 2027 têm dados)', async (ano) => {
    await expect(getFeriados(ano)).resolves.toEqual([]);
  });

  it('continua devolvendo dados nos anos cadastrados (a lista vazia vem da ausência de dados)', async () => {
    expect((await getFeriados(2027)).length).toBeGreaterThan(0);
  });
});
