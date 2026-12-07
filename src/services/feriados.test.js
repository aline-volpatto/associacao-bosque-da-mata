import { feriados } from '../data/feriados.js';
import { getFeriados } from './feriados.js';

const DOMINIO_OFICIAL = /\.(gov|jus|leg)\.br$/;

// Dias e meses (MM-DD) registrados em docs/fontes/feriados.md.
const DATAS_ESPERADAS = {
  2026: [
    '01-01', '01-20', '04-03', '04-21', '05-01', '06-13', '08-16',
    '09-07', '10-12', '11-02', '11-15', '11-20', '12-25',
  ],
  2027: [
    '01-01', '01-20', '04-21', '05-01', '06-13', '08-15',
    '09-07', '10-12', '11-02', '11-15', '11-20', '12-25',
  ],
};

describe('dados de feriados', () => {
  it('usam datas existentes no formato AAAA-MM-DD, só de 2026 e 2027', () => {
    for (const { data } of feriados) {
      expect(data).toMatch(/^202[67]-\d{2}-\d{2}$/);
      expect(new Date(`${data}T00:00:00Z`).toISOString().slice(0, 10)).toBe(data);
    }
  });

  it('têm nome e esfera válida', () => {
    for (const { nome, esfera } of feriados) {
      expect(nome.trim()).not.toBe('');
      expect(['nacional', 'estadual', 'municipal']).toContain(esfera);
    }
  });

  it('apontam para uma fonte https de domínio oficial', () => {
    for (const { fonte } of feriados) {
      const url = new URL(fonte);
      expect(url.protocol).toBe('https:');
      expect(url.hostname).toMatch(DOMINIO_OFICIAL);
    }
  });

  it('não repetem data', () => {
    const datas = feriados.map((feriado) => feriado.data);
    expect(new Set(datas).size).toBe(datas.length);
  });
});

describe('getFeriados', () => {
  it.each([2026, 2027])('traz exatamente os feriados de %i, em ordem de data', async (ano) => {
    const datas = (await getFeriados(ano)).map((feriado) => feriado.data);
    expect(datas).toEqual(DATAS_ESPERADAS[ano].map((diaMes) => `${ano}-${diaMes}`));
  });

  it.each([2026, 2027])('tem os feriados fixos de %i nas datas certas', async (ano) => {
    const porData = Object.fromEntries((await getFeriados(ano)).map((f) => [f.data, f]));
    expect(porData[`${ano}-04-21`]).toMatchObject({ nome: 'Tiradentes', esfera: 'nacional' });
    expect(porData[`${ano}-09-07`]).toMatchObject({ esfera: 'nacional' });
    expect(porData[`${ano}-12-25`]).toMatchObject({ nome: 'Natal', esfera: 'nacional' });
    expect(porData[`${ano}-01-20`]).toMatchObject({ esfera: 'municipal' });
    expect(porData[`${ano}-06-13`]).toMatchObject({ esfera: 'municipal' });
  });

  it.each([
    [2026, '2026-08-16'],
    [2027, '2027-08-15'],
  ])('põe a Data Magna de %i no domingo seguinte a 11/08', async (ano, domingo) => {
    const estaduais = (await getFeriados(ano)).filter((f) => f.esfera === 'estadual');
    expect(estaduais.map((f) => f.data)).toEqual([domingo]);
    expect(new Date(`${domingo}T00:00:00Z`).getUTCDay()).toBe(0);
  });

  it('não inclui pontos facultativos (Carnaval e Corpus Christi)', () => {
    const datas = feriados.map((feriado) => feriado.data);
    for (const facultativo of ['2026-02-16', '2026-02-17', '2026-06-04', '2027-02-08', '2027-02-09', '2027-05-27']) {
      expect(datas).not.toContain(facultativo);
    }
  });
});
