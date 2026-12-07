import raw from '../data/servicos/profissionais.json';
import { getCategoriasDeServicos, getProfissionais, getProfissional } from './servicos.js';

describe('serviços do bosque', () => {
  it('entrega todos os cadastros da origem, em ordem alfabética', async () => {
    const professionals = await getProfissionais();
    expect(professionals).toHaveLength(raw.length);
    const names = professionals.map((p) => p.nome);
    expect(names).toEqual([...names].sort(new Intl.Collator('pt-BR', { sensitivity: 'base' }).compare));
  });

  it('lista categorias sem repetição, com a contagem de cada uma', async () => {
    const categories = await getCategoriasDeServicos();
    expect(new Set(categories.map((c) => c.slug)).size).toBe(categories.length);
    expect(categories.every((c) => c.total > 0)).toBe(true);
  });

  it('acha um profissional pelo id e devolve null quando não existe', async () => {
    const [first] = await getProfissionais();
    expect((await getProfissional(first.id)).nome).toBe(first.nome);
    expect(await getProfissional('nao-existe')).toBeNull();
  });

  it('leva as palavras-chave da categoria para a busca', async () => {
    const lawyers = (await getProfissionais()).filter((p) => p.categorias.some((c) => c.nome === 'Advogado(a)'));
    expect(lawyers.length).toBeGreaterThan(0);
    expect(lawyers.every((p) => p.palavrasChave.includes('advocacia'))).toBe(true);
  });

  it('devolve cópias: alterar o resultado não altera os dados', async () => {
    const [first] = await getProfissionais();
    first.telefones.push('alterado');
    const copy = await getProfissional(first.id);
    expect(copy.telefones).not.toContain('alterado');
    copy.telefones.push('alterado');
    expect((await getProfissional(first.id)).telefones).not.toContain('alterado');
  });
});
