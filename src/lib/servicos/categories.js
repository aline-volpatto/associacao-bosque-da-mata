import { normalizeText } from './text.js';

/** Agrupa as categorias (já ordenadas) pela letra inicial, sem acento: "Árbitro" fica no "A". */
export function groupByInitial(categories) {
  const groups = new Map();
  for (const category of categories) {
    const letter = normalizeText(category.nome).charAt(0).toUpperCase();
    groups.set(letter, [...(groups.get(letter) ?? []), category]);
  }
  return [...groups.entries()];
}

/** Endereço da página da categoria (rota /servicos-do-bosque/categoria/:categoria). */
export const categoryPath = (slug) => `/servicos-do-bosque/categoria/${slug}`;
