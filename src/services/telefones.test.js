import { getTelefones } from './telefones.js';

const CATEGORIAS = ['emergência', 'saúde', 'serviços'];
// Toda fonte nova precisa ser oficial e entrar aqui de forma explícita.
const DOMINIOS_OFICIAIS = ['www.gov.br', 'samaetijucas.com.br', 'www.celesc.com.br'];
// Código de 3 dígitos, fixo com DDD 48 ou 0800.
const FORMATO_NUMERO = /^(1\d{2}|48[2-5]\d{7}|0800\d{7})$/;
const CAMPOS = ['categoria', 'fonte', 'numero', 'servico', 'verificadoEm'];

describe('telefones úteis', () => {
  let lista;
  beforeAll(async () => {
    lista = await getTelefones();
  });

  it('tem todos os campos, com número só em dígitos e de tamanho válido', () => {
    expect(lista.length).toBeGreaterThan(0);
    for (const t of lista) {
      expect(Object.keys(t).sort()).toEqual(CAMPOS);
      expect(t.servico.trim()).not.toBe('');
      expect(t.numero).toMatch(FORMATO_NUMERO);
    }
  });

  it('usa só as categorias previstas', () => {
    for (const t of lista) expect(CATEGORIAS).toContain(t.categoria);
  });

  it('aponta para fonte https em domínio oficial permitido', () => {
    for (const t of lista) {
      const url = new URL(t.fonte);
      expect(url.protocol).toBe('https:');
      expect(DOMINIOS_OFICIAIS).toContain(url.hostname);
    }
  });

  it('registra uma data de verificação que existe', () => {
    for (const { verificadoEm } of lista) {
      expect(verificadoEm).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(`${verificadoEm}T00:00:00Z`).toISOString().slice(0, 10)).toBe(verificadoEm);
    }
  });

  it('não repete número nem serviço', () => {
    expect(new Set(lista.map((t) => t.numero)).size).toBe(lista.length);
    expect(new Set(lista.map((t) => t.servico)).size).toBe(lista.length);
  });

  it.each([
    ['190', 'Polícia Militar'],
    ['192', 'SAMU'],
    ['193', 'Bombeiros'],
    ['199', 'Defesa Civil'],
  ])('traz a emergência %s (%s)', (numero, nome) => {
    const t = lista.find((item) => item.numero === numero);
    expect(t?.categoria).toBe('emergência');
    expect(t?.servico).toContain(nome);
  });
});
