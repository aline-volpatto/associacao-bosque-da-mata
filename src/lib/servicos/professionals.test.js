import {
  categoryNames,
  findByCategory,
  findById,
  getCategories,
  isValidProfessional,
  prepareCategoryKeywords,
  prepareProfessionals,
} from './professionals.js';

const valid = { id: '1', nome: 'Zé', categorias: ['Pedreiro'], telefones: ['(48) 9 9999-1234'] };

describe('isValidProfessional', () => {
  it('aceita cadastro válido', () => expect(isValidProfessional(valid)).toBe(true));
  it('aceita descrição e whatsapp opcionais', () => {
    expect(isValidProfessional({ ...valid, descricao: 'Reformas', whatsapp: false })).toBe(true);
  });
  it.each([
    ['sem nome', { ...valid, nome: '' }],
    ['nome muito longo', { ...valid, nome: 'x'.repeat(81) }],
    ['sem categorias', { ...valid, categorias: [] }],
    ['categoria como texto em vez de lista', { ...valid, categorias: 'Pedreiro' }],
    ['telefone inválido', { ...valid, telefones: ['123'] }],
    ['um dos telefones inválido', { ...valid, telefones: ['48999991234', '123'] }],
    ['telefones demais', { ...valid, telefones: ['48999991234', '48999991235', '48999991236', '48999991237'] }],
    ['id com caracteres perigosos', { ...valid, id: '../1' }],
    ['whatsapp não booleano', { ...valid, whatsapp: 'nao' }],
    ['descrição vazia', { ...valid, descricao: ' ' }],
    ['nulo', null],
  ])('rejeita %s', (_, item) => expect(isValidProfessional(item)).toBe(false));
});

describe('prepareProfessionals', () => {
  it('descarta inválidos, normaliza telefones e ordena por nome', () => {
    const out = prepareProfessionals([
      { ...valid, id: '2', nome: 'Bia', telefones: ['(47) 9000-0007'] },
      { ...valid, telefones: ['x'] },
      { ...valid, id: '3', nome: 'Ana' },
    ]);
    expect(out.map((p) => p.nome)).toEqual(['Ana', 'Bia']);
    expect(out[1].telefones).toEqual(['47990000007']);
    expect(out[1].temWhatsApp).toBe(true);
  });
  it('ignora ids repetidos, categorias e telefones duplicados', () => {
    const out = prepareProfessionals([
      { ...valid, categorias: ['Pedreiro', 'pedreiro'], telefones: ['48999991234', '(48) 9 9999-1234'] },
      { ...valid, nome: 'Outro' },
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].categorias).toHaveLength(1);
    expect(out[0].telefones).toHaveLength(1);
  });
  it('whatsapp: false desliga o WhatsApp', () => {
    expect(prepareProfessionals([{ ...valid, whatsapp: false }])[0].temWhatsApp).toBe(false);
  });
  it('entrada que não é array vira lista vazia', () => expect(prepareProfessionals({})).toEqual([]));
});

describe('categorias', () => {
  const list = prepareProfessionals([
    { ...valid, id: '1', categorias: ['Toldos', 'Serralheria'] },
    { ...valid, id: '2', categorias: ['Árbitro'] },
    { ...valid, id: '3', categorias: ['serralheria'] },
  ]);
  it('agrupa, conta (inclusive quem tem várias) e ordena em ordem alfabética pt-BR', () => {
    const cats = getCategories(list);
    expect(cats.map((c) => c.nome)).toEqual(['Árbitro', 'Serralheria', 'Toldos']);
    expect(cats[1].total).toBe(2);
  });
  it('findByCategory encontra quem tem a categoria entre várias', () => {
    expect(findByCategory(list, 'toldos')).toHaveLength(1);
    expect(findByCategory(list, 'serralheria')).toHaveLength(2);
  });
  it('categoryNames junta as categorias', () => expect(categoryNames(list[0])).toBe('Toldos · Serralheria'));
});

it('findById devolve o profissional do id e nulo quando não existe', () => {
  const list = prepareProfessionals([valid]);
  expect(findById(list, '1').nome).toBe('Zé');
  expect(findById(list, '99')).toBeNull();
});

describe('palavras-chave ocultas', () => {
  it('aceita palavrasChave válidas e rejeita inválidas', () => {
    expect(isValidProfessional({ ...valid, palavrasChave: ['pão'] })).toBe(true);
    expect(isValidProfessional({ ...valid, palavrasChave: 'pão' })).toBe(false);
    expect(isValidProfessional({ ...valid, palavrasChave: ['x'.repeat(41)] })).toBe(false);
  });
  it('junta as do cadastro com as da categoria', () => {
    const [p] = prepareProfessionals(
      [{ ...valid, palavrasChave: ['reforma'] }],
      prepareCategoryKeywords({ Pedreiro: ['obra'] }),
    );
    expect(p.palavrasChave).toEqual(['reforma', 'obra']);
  });
  it('mapa inválido vira vazio', () => {
    expect(prepareCategoryKeywords(null).size).toBe(0);
    expect(prepareCategoryKeywords(['a']).size).toBe(0);
  });
});
