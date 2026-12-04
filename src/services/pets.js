import { pets } from '../data/pets.js';

/** Pets do Espaço Pet. */
export async function getPets() {
  return structuredClone(pets);
}

/** Um pet pelo slug, ou null se não existir. */
export async function getPet(slug) {
  const pet = pets.find((item) => item.slug === slug);
  return pet ? structuredClone(pet) : null;
}
