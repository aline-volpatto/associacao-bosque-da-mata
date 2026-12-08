import { reunioes } from '../data/reunioes.js';

/** A próxima reunião (ou null) e as reuniões anteriores. */
export async function getReunioes() {
  return structuredClone(reunioes);
}
