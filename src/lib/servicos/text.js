/** Remove acentos e padroniza para comparação (ex.: "Eletricísta " -> "eletricista"). */
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/** Gera um slug seguro para URL (ex.: "Aulas particulares" -> "aulas-particulares"). */
export function slugify(value) {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** pluralize(1, 'profissional', 'profissionais') -> "1 profissional" */
export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}

const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' });
export const compareAlphabetically = (a, b) => collator.compare(a, b);
