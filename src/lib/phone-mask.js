// Máscara de telefone brasileiro (DDD + número) para campos de digitação.
// Funções puras, sem biblioteca. A validação continua em lib/validation/rules.js.

const MAX_DIGITS = 11;
const BRAZIL_DDI = '55';

const onlyDigits = (value) => String(value ?? '').replace(/\D/g, '');

/**
 * Formata os dígitos como "(00) 00000-0000" (celular) ou "(00) 0000-0000" (fixo).
 * Enquanto a pessoa digita, mostra só o que já existe: "(4", "(48) 9", "(48) 99999-0".
 * Para ao chegar em 11 dígitos. Um valor colado que começa com "+55" perde o código do país.
 */
export function formatPhoneMask(value) {
  const text = String(value ?? '').trim();
  let digits = onlyDigits(text);
  if (text.startsWith('+') && digits.startsWith(BRAZIL_DDI) && digits.length > MAX_DIGITS) {
    digits = digits.slice(BRAZIL_DDI.length);
  }
  digits = digits.slice(0, MAX_DIGITS);

  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  const ddd = digits.slice(0, 2);
  const number = digits.slice(2);
  // Fixo: 4 + 4. Celular: 5 + 4. Com 10 dígitos ainda não dá para saber, então segue o fixo.
  const split = digits.length > 10 ? 5 : 4;
  if (number.length <= split) return `(${ddd}) ${number}`;
  return `(${ddd}) ${number.slice(0, split)}-${number.slice(split)}`;
}

/**
 * Posição do cursor depois do `count`-ésimo dígito do texto (0 se não houver dígitos antes).
 * Se ainda vem um dígito, passa pelos símbolos ") " e "-" para ficar colado nele.
 */
export function caretAfterDigit(text, count) {
  if (count <= 0) return 0;
  let seen = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (/\d/.test(text[index])) seen += 1;
    if (seen === count) {
      let caret = index + 1;
      while (caret < text.length && !/\d/.test(text[caret])) caret += 1;
      return caret < text.length ? caret : index + 1;
    }
  }
  return text.length;
}

/**
 * Aplica a máscara ao que a pessoa acabou de digitar, apagar ou colar.
 * - `rawValue` e `caret`: texto do campo e posição do cursor depois da alteração;
 * - `previousValue`: texto mascarado de antes. Serve para o Backspace sobre um símbolo
 *   "(", ")", espaço ou "-": nenhum dígito sumiu, então apaga o dígito anterior ao cursor.
 * Devolve o texto mascarado e a posição em que o cursor deve ficar.
 */
export function applyPhoneMask(rawValue, caret, previousValue = '') {
  const raw = String(rawValue ?? '');
  const position = Math.min(Math.max(caret ?? raw.length, 0), raw.length);
  let digitsBefore = onlyDigits(raw.slice(0, position)).length;
  let source = raw;

  const deletedOnlySymbol =
    raw.length < previousValue.length && onlyDigits(raw) === onlyDigits(previousValue);
  if (deletedOnlySymbol && digitsBefore > 0) {
    const digits = onlyDigits(raw);
    source = digits.slice(0, digitsBefore - 1) + digits.slice(digitsBefore);
    digitsBefore -= 1;
  }

  const value = formatPhoneMask(source);
  return { value, caret: caretAfterDigit(value, digitsBefore) };
}
