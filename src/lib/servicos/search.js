import { normalizeText } from './text.js';
import { searchableText } from './professionals.js';

export const SEARCH_MIN_LENGTH = 2;
export const SEARCH_MAX_LENGTH = 50;
// Letras (com acento), números, espaço, hífen e apóstrofo.
const ALLOWED_PATTERN = /^[\p{L}\p{N}\s'-]*$/u;

/**
 * Valida o termo digitado. Retorna { valid, value, error }.
 * value é o termo limpo (sem espaços extras), pronto para filtrar.
 */
export function validateSearchTerm(raw) {
  const value = String(raw ?? '')
    .normalize('NFC') // acentos digitados como caractere composto viram uma letra só
    .replace(/\s+/g, ' ')
    .trim();

  if (value.length === 0) return { valid: false, value, error: '' };
  if (value.length > SEARCH_MAX_LENGTH) {
    return { valid: false, value, error: `Use no máximo ${SEARCH_MAX_LENGTH} caracteres.` };
  }
  if (!ALLOWED_PATTERN.test(value)) {
    return { valid: false, value, error: 'Use apenas letras, números e espaços.' };
  }
  if (value.length < SEARCH_MIN_LENGTH) {
    return { valid: false, value, error: `Digite pelo menos ${SEARCH_MIN_LENGTH} letras.` };
  }
  return { valid: true, value, error: '' };
}

/**
 * Reduz uma palavra (já sem acento) a uma forma básica, para singular e plural se encontrarem:
 * "paes" e "pao" -> "pao", "instalacoes" -> "instalacao", "flores" -> "flor", "imoveis" -> "imovel",
 * "eletricistas" -> "eletricista".
 */
export function stemWord(word) {
  if (word.length <= 3) return word;
  if (/(aes|oes)$/.test(word)) return `${word.slice(0, -3)}ao`;
  if (/aos$/.test(word)) return word.slice(0, -1);
  if (/[ae]is$/.test(word) && word.length > 4) return `${word.slice(0, -2)}l`; // imoveis -> imovel, animais -> animal
  if (/(res|zes|les)$/.test(word)) return word.slice(0, -2);
  if (word.endsWith('s')) return word.slice(0, -1);
  return word;
}

// Palavras que não ajudam a busca ("bolo de aniversário" = "bolo aniversário").
const STOP_WORDS = new Set(['a', 'o', 'as', 'os', 'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'para', 'pra', 'com', 'um', 'uma']);

const toStems = (text) =>
  normalizeText(text)
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !STOP_WORDS.has(word))
    .map(stemWord);

/**
 * Filtra por nome, descrição, categoria ou palavras-chave ocultas (ignora acentos, maiúsculas e plural).
 * Cada palavra digitada pode ser o começo de uma palavra do cadastro ("eletric" acha "eletricista").
 * Com várias palavras, mostra quem tem todas ("bolo aniversario"); se ninguém tiver todas,
 * mostra quem tem alguma, começando por quem combina mais ("pão francês" ainda acha a padaria).
 */
export function searchProfessionals(professionals, term) {
  const queryStems = toStems(term);
  if (queryStems.length === 0) return [];

  const scored = professionals
    .map((p) => {
      const stems = toStems(searchableText(p));
      const matches = queryStems.filter((q) => stems.some((s) => s.startsWith(q))).length;
      return { p, matches };
    })
    .filter(({ matches }) => matches > 0);

  const complete = scored.filter(({ matches }) => matches === queryStems.length);
  if (complete.length > 0) return complete.map(({ p }) => p);
  // sort é estável: empates mantêm a ordem alfabética original
  return scored.sort((a, b) => b.matches - a.matches).map(({ p }) => p);
}
