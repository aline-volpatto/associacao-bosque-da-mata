const BRAZIL_DDI = '55';
const VALID_PHONE = /^[1-9][1-9](9\d{8}|[2-5]\d{7})$/;

/** Mantém apenas dígitos. */
export function onlyDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

/**
 * Devolve só os dígitos (DDD + número) de um telefone BR válido, ou '' se inválido.
 * Celulares antigos sem o 9 na frente (ex.: (47) 9000-0007) ganham o 9 automaticamente.
 */
export function normalizePhone(value) {
  let digits = onlyDigits(value);
  if (digits.length > 11 && digits.startsWith(BRAZIL_DDI)) digits = digits.slice(BRAZIL_DDI.length);
  if (digits.length === 10 && /[6-9]/.test(digits[2])) digits = `${digits.slice(0, 2)}9${digits.slice(2)}`;
  return VALID_PHONE.test(digits) ? digits : '';
}

export const isValidBrazilianPhone = (value) => normalizePhone(value) !== '';

/** Celular = 9 dígitos começando com 9 depois do DDD. É o caso em que mostramos o WhatsApp. */
export const isMobilePhone = (value) => normalizePhone(value).length === 11;

/** Formata para exibição: (48) 99999-1234 ou (48) 3265-0123. */
export function formatPhone(value) {
  const digits = normalizePhone(value);
  if (!digits) return '';
  const ddd = digits.slice(0, 2);
  const number = digits.slice(2);
  const splitAt = number.length - 4;
  return `(${ddd}) ${number.slice(0, splitAt)}-${number.slice(splitAt)}`;
}

/** Link wa.me. Retorna null se não for celular válido (nunca monta URL com dado sujo). */
export function toWhatsAppLink(value, message = '') {
  if (!isMobilePhone(value)) return null;
  const url = new URL(`https://wa.me/${BRAZIL_DDI}${normalizePhone(value)}`);
  if (message) url.searchParams.set('text', message);
  return url.toString();
}

export function toTelLink(value) {
  const digits = normalizePhone(value);
  return digits ? `tel:+${BRAZIL_DDI}${digits}` : null;
}
