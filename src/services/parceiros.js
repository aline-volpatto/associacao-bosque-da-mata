import { parceiros } from '../data/parceiros.js';

/** Parceiros do bairro. */
export async function getParceiros() {
  return structuredClone(parceiros);
}
