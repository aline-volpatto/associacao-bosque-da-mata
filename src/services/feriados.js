import { feriados } from '../data/feriados.js';

/** Feriados de um ano, em ordem de data. */
export async function getFeriados(ano) {
  return feriados
    .filter((feriado) => feriado.data.startsWith(`${ano}-`))
    .map((feriado) => structuredClone(feriado))
    .sort((a, b) => a.data.localeCompare(b.data));
}
