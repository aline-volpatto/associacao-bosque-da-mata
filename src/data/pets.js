/**
 * Pets do Espaço Pet. Na Entrega 1, só exemplos fictícios com selo (AB-026).
 *
 * @typedef {object} Pet
 * @property {string} slug
 * @property {'perdido' | 'adocao'} situacao
 * @property {string} especie
 * @property {string} descricao
 * @property {string} [local]   Onde foi visto pela última vez (só perdido).
 * @property {{ src: string, alt: string }[]} fotos  Ilustrações com texto alternativo.
 * @property {boolean} exemplo  true para conteúdo fictício.
 */

/** @type {Pet[]} */
export const pets = [];
