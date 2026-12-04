import { telefones } from '../data/telefones.js';

/** Telefones úteis de Tijucas/SC. */
export async function getTelefones() {
  return structuredClone(telefones);
}
