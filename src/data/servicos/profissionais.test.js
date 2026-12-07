// Protege o arquivo de dados: se um cadastro estiver errado, o CI falha.
// Os títulos não citam nomes, porque a saída do CI é pública.
import { describe, expect, it } from 'vitest';
import raw from './profissionais.json';
import keywords from './palavras-chave.json';
import { isValidProfessional, prepareCategoryKeywords } from '../../lib/servicos/professionals.js';

describe('profissionais.json', () => {
  it('é uma lista com cadastros', () => {
    expect(Array.isArray(raw)).toBe(true);
    expect(raw.length).toBeGreaterThan(0);
  });

  it.each(raw.map((p, i) => [i + 1, p]))(
    'cadastro nº %i está completo e com telefone válido',
    (_, item) => expect(isValidProfessional(item)).toBe(true),
  );

  it('guarda só os campos previstos (nada além do necessário)', () => {
    const allowed = ['id', 'nome', 'categorias', 'telefones', 'descricao', 'whatsapp', 'palavrasChave'];
    const extra = raw.flatMap((p) => Object.keys(p).filter((key) => !allowed.includes(key)));
    expect(extra).toEqual([]);
  });

  it('não tem ids repetidos', () => {
    const ids = raw.map((p) => String(p.id));
    const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(repeated).toEqual([]);
  });

  it('palavras-chave.json só usa categorias que existem e listas válidas', () => {
    const categories = new Set(raw.flatMap((p) => p.categorias));
    const keys = Object.keys(keywords).filter((k) => !k.startsWith('_'));
    expect(keys.filter((k) => !categories.has(k))).toEqual([]);
    expect(prepareCategoryKeywords(keywords).size).toBe(keys.length);
  });
});
