// Contrato único dos serviços (AB-120), igual para os dados estáticos de hoje e para o Firestore de amanhã:
// - buscar UM item que não existe devolve null (nunca undefined, lista vazia ou erro);
// - buscar uma LISTA sem resultado devolve [] (nunca null ou undefined);
// - tudo o que sai de um serviço vale no esquema da entidade.
import { z } from 'zod';
import { findById } from '../lib/servicos/professionals.js';
import {
  getCategoriasDeServicos,
  getEvento,
  getEventos,
  getFeriados,
  getParceiros,
  getPet,
  getPets,
  getProfissional,
  getProfissionais,
  getReunioes,
  getTelefones,
} from './index.js';
import {
  categoriaServicosSchema,
  eventoSchema,
  feriadoSchema,
  parceiroSchema,
  petSchema,
  profissionalSchema,
  reunioesSchema,
  telefoneSchema,
} from '../schemas/entidades.js';

const NAO_EXISTEM = ['nao-existe', '', ' ', '../x', 'undefined', 'null', undefined, null, 0, 99999, {}, []];
const nome = (v) => JSON.stringify(v) ?? String(v);

describe.each([
  ['getEvento', getEvento],
  ['getPet', getPet],
  ['getProfissional', getProfissional],
])('%s: não encontrado é null', (_, buscar) => {
  it.each(NAO_EXISTEM.map((v) => [nome(v), v]))('entrada %s devolve null', async (__, entrada) => {
    expect(await buscar(entrada)).toBeNull();
  });
});

describe('listas sem resultado são [] (nunca null nem undefined)', () => {
  it.each([undefined, null, 1999, 2028, 'abc', {}])('getFeriados(%s)', async (ano) => {
    expect(await getFeriados(ano)).toEqual([]);
  });
});

describe('a resposta de cada serviço vale no esquema da entidade', () => {
  it.each([
    ['getEventos', getEventos, eventoSchema],
    ['getFeriados(2026)', () => getFeriados(2026), feriadoSchema],
    ['getFeriados(2027)', () => getFeriados(2027), feriadoSchema],
    ['getTelefones', getTelefones, telefoneSchema],
    ['getParceiros', getParceiros, parceiroSchema],
    ['getPets', getPets, petSchema],
    ['getProfissionais', getProfissionais, profissionalSchema],
    ['getCategoriasDeServicos', getCategoriasDeServicos, categoriaServicosSchema],
  ])('%s', async (_, buscar, schema) => {
    const lista = await buscar();
    expect(lista.length).toBeGreaterThan(0);
    expect(z.array(schema).safeParse(lista).error?.issues ?? []).toEqual([]);
  });

  it('getReunioes', async () => {
    expect(reunioesSchema.safeParse(await getReunioes()).error?.issues ?? []).toEqual([]);
  });

  it('o item achado por getEvento, getPet e getProfissional também vale no esquema', async () => {
    const [evento] = await getEventos();
    const [pet] = await getPets();
    const [profissional] = await getProfissionais();
    expect(eventoSchema.safeParse(await getEvento(evento.slug)).success).toBe(true);
    expect(petSchema.safeParse(await getPet(pet.slug)).success).toBe(true);
    expect(profissionalSchema.safeParse(await getProfissional(profissional.id)).success).toBe(true);
  });
});

describe('findById não confunde entrada ausente com um id de texto', () => {
  const lista = ['undefined', 'null', 'object-object', '1'].map((id) => ({ id }));

  it.each([undefined, null, {}, []])('findById(%s) é null mesmo existindo o id "undefined" ou "null"', (entrada) => {
    expect(findById(lista, entrada)).toBeNull();
  });

  it('acha por texto e por número', () => {
    expect(findById(lista, '1')).toEqual({ id: '1' });
    expect(findById(lista, 1)).toEqual({ id: '1' });
    expect(findById(lista, 'undefined')).toEqual({ id: 'undefined' });
  });
});
