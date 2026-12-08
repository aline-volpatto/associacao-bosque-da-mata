/**
 * Reuniões da associação. Na Entrega 1, a próxima reunião é fictícia, com selo "exemplo"
 * (exceção autorizada na AB-054): sem nomes de pessoas e sem link. Não é um evento: fica fora
 * de eventos.js, então não aparece no Calendário nem em Eventos.
 *
 * @typedef {object} Pauta
 * @property {string} titulo
 * @property {string} explicacao
 *
 * @typedef {object} Reuniao
 * @property {string} slug
 * @property {string} data     Data no formato AAAA-MM-DD.
 * @property {string} hora     Hora no formato HH:MM.
 * @property {Pauta[]} pautas
 * @property {boolean} exemplo  true para conteúdo fictício.
 *
 * @typedef {object} ReuniaoAnterior
 * @property {string} slug
 * @property {string} data     Data no formato AAAA-MM-DD.
 */

/** @type {{ proxima: Reuniao | null, anteriores: ReuniaoAnterior[] }} */
export const reunioes = {
  proxima: {
    slug: 'reuniao-exemplo',
    data: '2027-03-10',
    hora: '19:00',
    pautas: [
      {
        titulo: 'Limpeza das ruas',
        explicacao: 'Conversa sobre os pontos que precisam de limpeza e como cada um pode ajudar.',
      },
      {
        titulo: 'Convivência com animais',
        explicacao: 'Troca de ideias sobre os cuidados nos passeios com animais de estimação.',
      },
      {
        titulo: 'Ideias para o bairro',
        explicacao: 'Espaço aberto para os moradores sugerirem assuntos e atividades.',
      },
    ],
    exemplo: true,
  },
  anteriores: [],
};
