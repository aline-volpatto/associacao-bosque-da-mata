import { getToday, setClock } from '../lib/date.js';
import {
  getEvento,
  getEventos,
  getFeriados,
  getParceiros,
  getPet,
  getPets,
  getTelefones,
  submitExemplo,
} from './index.js';

describe('eventos', () => {
  it('traz o Natal do Bosque exatamente como aprovado', async () => {
    expect(await getEvento('natal-do-bosque-2026')).toEqual({
      slug: 'natal-do-bosque-2026',
      titulo: 'Natal do Bosque',
      data: '2026-12-13',
      hora: '10:00',
      local: 'Lagoa do Bosque',
      detalhes: [
        'Cada família leva uma bebida (água, suco ou refrigerante).',
        'Arrecadação de alimentos para doação: levar 1 kg de alimento não perecível.',
      ],
    });
  });

  it('lista só eventos reais, ordenados por data e hora', async () => {
    const lista = await getEventos();
    expect(lista.map((e) => e.slug)).toEqual(['natal-do-bosque-2026']);
    const chaves = lista.map((e) => `${e.data}T${e.hora}`);
    expect(chaves).toEqual([...chaves].sort());
  });

  it('cada evento tem slug único e data e hora válidas', async () => {
    const lista = await getEventos();
    expect(new Set(lista.map((e) => e.slug)).size).toBe(lista.length);
    for (const e of lista) {
      expect(e.slug).toMatch(/^[a-z0-9-]+$/);
      expect(Number.isNaN(new Date(`${e.data}T${e.hora}:00`).getTime())).toBe(false);
    }
  });

  it('devolve null para evento inexistente', async () => {
    expect(await getEvento('nao-existe')).toBeNull();
  });

  it('devolve cópias: alterar o resultado não altera os dados', async () => {
    const [natal] = await getEventos();
    natal.titulo = 'alterado';
    natal.detalhes.push('extra');
    expect((await getEvento('natal-do-bosque-2026')).titulo).toBe('Natal do Bosque');
    expect((await getEvento('natal-do-bosque-2026')).detalhes).toHaveLength(2);
  });
});

describe('demais serviços', () => {
  it('respondem com listas (vazias até as issues que trazem os dados)', async () => {
    expect(await getFeriados(2026)).toEqual([]);
    expect(await getTelefones()).toEqual([]);
    expect(await getParceiros()).toEqual([]);
    expect(await getPets()).toEqual([]);
    expect(await getPet('qualquer')).toBeNull();
  });
});

describe('submitExemplo', () => {
  afterEach(() => vi.restoreAllMocks());

  it('não envia nem guarda nada e informa que o envio está indisponível', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    expect(await submitExemplo({ email: 'teste@exemplo.com' })).toEqual({ status: 'indisponivel' });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(setItemSpy).not.toHaveBeenCalled();
  });
});

describe('getToday', () => {
  afterEach(() => setClock());

  it('usa o relógio real por padrão', () => {
    const antes = Date.now();
    const hoje = getToday().getTime();
    expect(hoje).toBeGreaterThanOrEqual(antes);
    expect(hoje).toBeLessThanOrEqual(Date.now());
  });

  it('aceita uma data fixa em teste e volta ao relógio real', () => {
    setClock(() => new Date('2027-03-01T12:00:00'));
    expect(getToday().getFullYear()).toBe(2027);
    setClock();
    expect(getToday().getFullYear()).toBeGreaterThanOrEqual(2026);
  });
});
