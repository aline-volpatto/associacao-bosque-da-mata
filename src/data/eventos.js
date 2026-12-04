/**
 * Eventos reais da associação. Nunca incluir eventos fictícios (decisão D5).
 * A página Eventos e o Calendário leem desta mesma lista.
 *
 * @typedef {object} Evento
 * @property {string} slug        Identificador usado na âncora `/eventos#<slug>`.
 * @property {string} titulo
 * @property {string} data        Data no formato AAAA-MM-DD.
 * @property {string} hora        Hora no formato HH:MM.
 * @property {string} local
 * @property {string[]} detalhes  Orientações para os moradores.
 */

/** @type {Evento[]} */
export const eventos = [
  {
    slug: 'natal-do-bosque-2026',
    titulo: 'Natal do Bosque',
    data: '2026-12-13',
    hora: '10:00',
    local: 'Lagoa do Bosque',
    detalhes: [
      'Cada família leva uma bebida (água, suco ou refrigerante).',
      'Arrecadação de alimentos para doação: levar 1 kg de alimento não perecível.',
    ],
  },
];
