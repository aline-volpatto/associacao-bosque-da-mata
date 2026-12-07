/**
 * Parceiros do bairro. Na Entrega 1, só exemplos fictícios com selo (AB-028):
 * sem nomes, logos, telefones, endereços ou links.
 *
 * @typedef {object} Parceiro
 * @property {string} slug
 * @property {string} nome
 * @property {string} descricao
 * @property {boolean} exemplo  true para conteúdo fictício.
 */

const DESCRICAO_DE_EXEMPLO =
  'Aqui vai aparecer uma breve descrição do parceiro e do que ele oferece aos moradores.';

/** @type {Parceiro[]} */
export const parceiros = [1, 2, 3].map((numero) => ({
  slug: `parceiro-exemplo-${numero}`,
  nome: `Parceiro exemplo ${numero}`,
  descricao: DESCRICAO_DE_EXEMPLO,
  exemplo: true,
}));
