import { describe, expect, it } from 'vitest';
import { searchProfessionals, stemWord, validateSearchTerm, SEARCH_MAX_LENGTH } from './search.js';
import { prepareCategoryKeywords, prepareProfessionals } from './professionals.js';

describe('validateSearchTerm', () => {
  it('vazio não é erro, só não busca', () => {
    expect(validateSearchTerm('   ')).toEqual({ valid: false, value: '', error: '' });
  });
  it('exige mínimo de 2 letras', () => expect(validateSearchTerm('a').error).toMatch(/pelo menos/));
  it('limita o tamanho máximo', () => {
    expect(validateSearchTerm('a'.repeat(SEARCH_MAX_LENGTH + 1)).error).toMatch(/no máximo/);
  });
  it.each([
    '<script>',
    '"><img src=x onerror=alert(1)>',
    'javascript:alert(1)',
    'a"; drop',
    '{{x}}',
    'ab/cd',
    '%00ab',
    'ab\u0000cd',
    '😀😀',
  ])('bloqueia caracteres especiais: %s', (v) => {
    const r = validateSearchTerm(v);
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/apenas letras/);
  });
  it('aceita acentos, números, hífen e apóstrofo e normaliza espaços', () => {
    expect(validateSearchTerm("  João   D'Ávila-2 ")).toEqual({ valid: true, value: "João D'Ávila-2", error: '' });
  });
  it('aceita acento digitado em forma decomposta (NFD)', () => {
    expect(validateSearchTerm('água').valid).toBe(true);
  });
});

describe('searchProfessionals', () => {
  const list = prepareProfessionals([
    { id: '1', nome: 'Volt Instalações', categorias: ['Elétrica / Eletricista'], telefones: ['48999991234'] },
    { id: '2', nome: 'Loja Exemplo', categorias: ['Revendedores'], telefones: ['47990000004'], descricao: 'Natura, Boticário' },
  ]);
  it('busca por categoria ignorando acento e caixa', () => {
    expect(searchProfessionals(list, 'ELETRIC')).toHaveLength(1);
  });
  it('busca pela descrição (ex.: marca revendida)', () => {
    expect(searchProfessionals(list, 'boticario')[0].nome).toBe('Loja Exemplo');
  });
  it('termo vazio retorna lista vazia', () => expect(searchProfessionals(list, '')).toEqual([]));
});

describe('busca inteligente', () => {
  const list = prepareProfessionals(
    [
      { id: '1', nome: 'Padaria Exemplo', categorias: ['Alimentação'], telefones: ['47990000005'], palavrasChave: ['pão'] },
      { id: '2', nome: 'Sorriso Odontologia', categorias: ['Clínica Dentária'], telefones: ['48990000008'] },
      { id: '3', nome: 'Volt Instalações', categorias: ['Elétrica / Eletricista'], telefones: ['48999991234'] },
      { id: '4', nome: 'Doceria Exemplo', categorias: ['Bolos e Doces'], telefones: ['47990000006'] },
    ],
    prepareCategoryKeywords({
      _comentario: 'ignorado',
      'Clínica Dentária': ['dentista'],
      'Bolos e Doces': ['bolo', 'aniversário'],
      Inválida: 'não é lista',
    }),
  );
  const names = (term) => searchProfessionals(list, term).map((p) => p.nome);

  it('palavra-chave do cadastro: "pães" e "pão" acham a padaria', () => {
    expect(names('pães')).toEqual(['Padaria Exemplo']);
    expect(names('pao')).toEqual(['Padaria Exemplo']);
  });
  it('palavra-chave da categoria: "dentista" acha a clínica', () => {
    expect(names('dentistas')).toEqual(['Sorriso Odontologia']);
  });
  it('plural e singular se encontram', () => {
    expect(names('eletricistas')).toEqual(['Volt Instalações']);
    expect(names('instalação')).toEqual(['Volt Instalações']);
  });
  it('várias palavras: prefere quem tem todas, ignorando "de"', () => {
    expect(names('bolo de aniversário')).toEqual(['Doceria Exemplo']);
  });
  it('se ninguém tem todas as palavras, mostra quem tem alguma', () => {
    expect(names('pão francês')).toEqual(['Padaria Exemplo']);
    expect(names('bolo eletricista')).toEqual(['Doceria Exemplo', 'Volt Instalações']);
  });
  it('nenhuma palavra combina: lista vazia', () => expect(names('astronauta')).toEqual([]));
  it('começo da palavra continua funcionando', () => expect(names('odonto')).toEqual(['Sorriso Odontologia']));
  it('só palavras vazias não buscam nada', () => expect(names('de da')).toEqual([]));
});

describe('stemWord', () => {
  it.each([
    ['paes', 'pao'],
    ['pao', 'pao'],
    ['instalacoes', 'instalacao'],
    ['flores', 'flor'],
    ['eletricistas', 'eletricista'],
    ['maos', 'mao'],
    ['imoveis', 'imovel'],
    ['animais', 'animal'],
    ['mais', 'mai'],
    ['gas', 'gas'],
  ])('%s -> %s', (input, expected) => expect(stemWord(input)).toBe(expected));
});
