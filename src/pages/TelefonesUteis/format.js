import { formatPhone, toTelLink } from '../../lib/servicos/phone.js';

// Nomes das fontes, como em docs/fontes/telefones.md. Fonte nova sem nome mostra o domínio.
const SOURCE_NAMES = {
  'www.gov.br': 'Anatel',
  'samaetijucas.com.br': 'SAMAE Tijucas',
  'www.celesc.com.br': 'Celesc',
};

const TOLL_FREE = /^(0800)(\d{3})(\d{4})$/;

/** Fixo com DDD: (48) 3263-4065. 0800: 0800 048 0196. Códigos de 3 dígitos ficam como estão. */
export function formatNumber(numero) {
  if (TOLL_FREE.test(numero)) return numero.replace(TOLL_FREE, '$1 $2 $3');
  return formatPhone(numero) || numero;
}

/** Fixo com DDD ganha +55; 0800 e códigos de 3 dígitos são discados como estão. */
export function telHref(numero) {
  return toTelLink(numero) ?? `tel:${numero}`;
}

/** AAAA-MM-DD → DD/MM/AAAA, sem passar por Date (evita troca de dia por fuso). */
export function formatDate(isoDate) {
  return isoDate.split('-').reverse().join('/');
}

export function sourceName(url) {
  const { hostname } = new URL(url);
  return SOURCE_NAMES[hostname] ?? hostname;
}
