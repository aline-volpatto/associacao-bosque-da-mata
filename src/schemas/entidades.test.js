// Prova que cada esquema aceita o dado certo e recusa, um por um, os defeitos que importam.
// Cada recusa parte de um dado válido com UMA mudança, para o teste não passar por outro motivo.
import {
  dataSchema,
  eventoSchema,
  feriadoSchema,
  horaSchema,
  idSchema,
  parceiroSchema,
  petSchema,
  profissionalBrutoEstritoSchema,
  profissionalBrutoSchema,
  profissionalSchema,
  reunioesSchema,
  telefoneSchema,
} from './entidades.js';

const evento = { slug: 'natal', titulo: 'Natal', data: '2026-12-13', hora: '10:00', local: 'Lagoa', detalhes: ['a'] };
const feriado = { data: '2026-01-01', nome: 'Ano-novo', esfera: 'nacional', fonte: 'https://www.planalto.gov.br/x' };
const telefone = {
  servico: 'PM',
  numero: '190',
  categoria: 'emergência',
  fonte: 'https://www.gov.br/x',
  verificadoEm: '2026-12-07',
};
const parceiro = { slug: 'p-1', nome: 'P', descricao: 'd', exemplo: true };
const pet = {
  slug: 'rex',
  situacao: 'perdido',
  especie: 'cachorro',
  descricao: 'd',
  local: 'praça',
  fotos: [{ src: '/a.svg', alt: 'a' }],
  exemplo: true,
};
const reuniao = { slug: 'r', data: '2027-03-10', hora: '19:00', pautas: [{ titulo: 't', explicacao: 'e' }], exemplo: true };
const reunioes = { proxima: reuniao, anteriores: [{ slug: 'r0', data: '2026-01-10' }] };
const bruto = { id: '1', nome: 'Zé', categorias: ['Pedreiro'], telefones: ['(48) 9 9999-1234'] };
const profissional = {
  id: '1',
  nome: 'Zé',
  descricao: '',
  categorias: [{ nome: 'Pedreiro', slug: 'pedreiro' }],
  telefones: ['48999991234'],
  temWhatsApp: true,
  palavrasChave: [],
};

const casos = [
  ['evento', eventoSchema, evento, [
    ['slug com maiúscula', { slug: 'Natal' }],
    ['data inexistente', { data: '2026-02-30' }],
    ['hora 24:00', { hora: '24:00' }],
    ['título vazio', { titulo: ' ' }],
    ['detalhes que não é lista', { detalhes: 'a' }],
    ['campo a mais', { visibilidade: 'todos' }],
  ]],
  ['feriado', feriadoSchema, feriado, [
    ['esfera desconhecida', { esfera: 'federal' }],
    ['fonte http', { fonte: 'http://exemplo.gov.br' }],
    ['fonte que não é endereço', { fonte: 'lei 662' }],
    ['data em outro formato', { data: '01/01/2026' }],
  ]],
  ['telefone', telefoneSchema, telefone, [
    ['número com máscara', { numero: '(48) 3263-4065' }],
    ['categoria desconhecida', { categoria: 'lazer' }],
    ['sem data de verificação', { verificadoEm: undefined }],
    ['verificado em data inexistente', { verificadoEm: '2026-13-01' }],
  ]],
  ['parceiro', parceiroSchema, parceiro, [
    ['exemplo como texto', { exemplo: 'sim' }],
    ['descrição vazia', { descricao: '' }],
  ]],
  ['pet', petSchema, pet, [
    ['situação desconhecida', { situacao: 'achado' }],
    ['espécie fora da lista', { especie: 'cão' }],
    ['foto sem texto alternativo', { fotos: [{ src: '/a.svg', alt: '' }] }],
    ['local vazio', { local: '' }],
  ]],
  ['reuniões', reunioesSchema, reunioes, [
    ['próxima ausente (undefined)', { proxima: undefined }],
    ['anterior sem data', { anteriores: [{ slug: 'r0' }] }],
    ['pauta sem explicação', { proxima: { ...reuniao, pautas: [{ titulo: 't' }] } }],
  ]],
  ['profissional (cadastro bruto)', profissionalBrutoSchema, bruto, [
    ['nome vazio', { nome: '' }],
    ['nome com 81 caracteres', { nome: 'x'.repeat(81) }],
    ['telefone inválido', { telefones: ['123'] }],
    ['id com ../', { id: '../1' }],
    ['id com 37 caracteres', { id: 'a'.repeat(37) }],
    ['id nulo', { id: null }],
    ['whatsapp como texto', { whatsapp: 'nao' }],
  ]],
  ['profissional (entregue)', profissionalSchema, profissional, [
    ['telefone com máscara', { telefones: ['(48) 99999-1234'] }],
    ['sem categoria', { categorias: [] }],
    ['slug de categoria inválido', { categorias: [{ nome: 'A', slug: 'A b' }] }],
  ]],
];

describe.each(casos)('esquema de %s', (_, schema, valido, defeitos) => {
  it('aceita o dado correto', () => {
    expect(schema.safeParse(valido).success).toBe(true);
  });

  it.each(defeitos)('recusa: %s', (__, mudanca) => {
    expect(schema.safeParse({ ...valido, ...mudanca }).success).toBe(false);
  });
});

describe('detalhes', () => {
  it('reuniões aceita proxima null', () => {
    expect(reunioesSchema.safeParse({ proxima: null, anteriores: [] }).success).toBe(true);
  });

  it('o pet sem local passa: não há regra de negócio que exija o local do perdido (pendente)', () => {
    const { local: _local, ...semLocal } = pet;
    expect(petSchema.safeParse(semLocal).success).toBe(true);
  });

  it('o cadastro bruto aceita campos a mais (fonte futura); o estrito, não', () => {
    const comExtra = { ...bruto, apelido: 'x' };
    expect(profissionalBrutoSchema.safeParse(comExtra).success).toBe(true);
    expect(profissionalBrutoEstritoSchema.safeParse(comExtra).success).toBe(false);
  });

  it('o cadastro bruto aceita id numérico válido e recusa o inválido', () => {
    expect(profissionalBrutoSchema.safeParse({ ...bruto, id: 7 }).success).toBe(true);
    expect(profissionalBrutoSchema.safeParse({ ...bruto, id: -7 }).success).toBe(false);
    expect(profissionalBrutoSchema.safeParse({ ...bruto, id: 1.5 }).success).toBe(false);
  });

  it('idSchema segue a regra única de lib/servicos/id.js', () => {
    expect(idSchema.safeParse('a-b-1').success).toBe(true);
    expect(idSchema.safeParse('a--b').success).toBe(false);
    expect(idSchema.safeParse('-a').success).toBe(false);
    expect(idSchema.safeParse('a_b').success).toBe(false);
  });

  it('data e hora', () => {
    expect(dataSchema.safeParse('2028-02-29').success).toBe(true);
    expect(dataSchema.safeParse('2027-02-29').success).toBe(false);
    expect(horaSchema.safeParse('23:59').success).toBe(true);
    expect(horaSchema.safeParse('9:00').success).toBe(false);
  });
});
