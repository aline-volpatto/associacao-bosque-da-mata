import { compareAlphabetically, normalizeText, slugify } from './text.js';
import { normalizePhone } from './phone.js';
import { palavrasChaveListaSchema, profissionalBrutoSchema } from '../../schemas/profissional.js';

/**
 * Valida um cadastro vindo do JSON. Cadastros inválidos são descartados, não quebram a página
 * (decisão AB-120: em produção o site segue no ar; quem acusa o erro é o teste do dado estático,
 * que usa `explainProfessionals`). A regra mora em schemas/profissional.js.
 */
export function isValidProfessional(item) {
  return profissionalBrutoSchema.safeParse(item).success;
}

/**
 * SÓ PARA TESTES E FERRAMENTAS: o site não chama esta função (em produção vale `isValidProfessional`,
 * que descarta o cadastro inválido sem avisar). Separa os cadastros e diz, sem citar nomes, por que cada um seria
 * descartado (índice na lista, id e problemas) e quais ids se repetem.
 */
export function explainProfessionals(rawList) {
  const list = Array.isArray(rawList) ? rawList : [];
  const problems = [];
  const seen = new Set();
  list.forEach((item, index) => {
    const result = profissionalBrutoSchema.safeParse(item);
    const id = item?.id;
    if (!result.success) {
      problems.push({ index, id, problems: result.error.issues.map((i) => `${i.path.join('.') || '(cadastro)'}: ${i.message}`) });
    } else {
      if (seen.has(String(id))) problems.push({ index, id, problems: ['id repetido'] });
      seen.add(String(id));
    }
  });
  return problems;
}

function isKeywordList(list) {
  return palavrasChaveListaSchema.safeParse(list).success;
}

/**
 * Valida o mapa de palavras-chave por categoria (src/data/servicos/palavras-chave.json).
 * Chaves começando com "_" são comentários. Listas inválidas são ignoradas.
 */
export function prepareCategoryKeywords(rawMap) {
  if (rawMap === null || typeof rawMap !== 'object' || Array.isArray(rawMap)) return new Map();
  const entries = Object.entries(rawMap).filter(([key, list]) => !key.startsWith('_') && isKeywordList(list));
  return new Map(entries.map(([category, list]) => [slugify(category), list.map((k) => k.trim())]));
}

function uniqueBy(list, getKey) {
  const seen = new Set();
  return list.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function toProfessional(raw, categoryKeywords) {
  const categorias = uniqueBy(
    raw.categorias.map((nome) => ({ nome: nome.trim(), slug: slugify(nome) })),
    (c) => c.slug,
  );
  return {
    id: String(raw.id),
    nome: raw.nome.trim(),
    descricao: raw.descricao?.trim() ?? '',
    categorias,
    telefones: uniqueBy(raw.telefones.map(normalizePhone), (t) => t),
    // whatsapp: false no JSON esconde o botão do WhatsApp mesmo sendo celular
    temWhatsApp: raw.whatsapp !== false,
    // Só para a busca: nunca aparecem na tela.
    palavrasChave: [
      ...(raw.palavrasChave ?? []),
      ...categorias.flatMap((c) => categoryKeywords.get(c.slug) ?? []),
    ],
  };
}

/** Limpa, valida, remove ids repetidos e ordena (por nome) a lista de profissionais. */
export function prepareProfessionals(rawList, categoryKeywords = new Map()) {
  if (!Array.isArray(rawList)) return [];
  const valid = uniqueBy(rawList.filter(isValidProfessional), (p) => String(p.id));
  return valid.map((raw) => toProfessional(raw, categoryKeywords)).sort((a, b) => compareAlphabetically(a.nome, b.nome));
}

/** Categorias únicas em ordem alfabética, com contagem de profissionais. */
export function getCategories(professionals) {
  const map = new Map();
  for (const p of professionals) {
    for (const { nome, slug } of p.categorias) {
      const current = map.get(slug) ?? { nome, slug, total: 0 };
      current.total += 1;
      map.set(slug, current);
    }
  }
  return [...map.values()].sort((a, b) => compareAlphabetically(a.nome, b.nome));
}

/** Endereço da página do profissional (rota /servicos-do-bosque/profissional/:id). */
export const professionalPath = (id) => `/servicos-do-bosque/profissional/${id}`;

// Contrato dos serviços (AB-120): não encontrado é sempre null. Só texto ou número pode ser id:
// `undefined`, `null` ou objeto não podem virar o id "undefined", "null" ou "[object Object]".
export const findById = (professionals, id) =>
  typeof id === 'string' || typeof id === 'number' ? (professionals.find((p) => p.id === String(id)) ?? null) : null;

export const findByCategory = (professionals, slug) =>
  professionals.filter((p) => p.categorias.some((c) => c.slug === slug));

/** Texto pesquisável: nome, descrição, categorias e palavras-chave ocultas, sem acentos. */
export const searchableText = (p) =>
  normalizeText([p.nome, p.descricao, ...p.categorias.map((c) => c.nome), ...(p.palavrasChave ?? [])].join(' '));

export const categoryNames = (p) => p.categorias.map((c) => c.nome).join(' · ');
