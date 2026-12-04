/**
 * Feriados de 2026 e 2027 (nacionais, de Santa Catarina e de Tijucas).
 * Preenchido na AB-016, com a fonte oficial de cada data em docs/fontes/feriados.md.
 *
 * @typedef {object} Feriado
 * @property {string} data    Data no formato AAAA-MM-DD.
 * @property {string} nome
 * @property {'nacional' | 'estadual' | 'municipal'} esfera
 * @property {string} fonte   URL da fonte oficial (lei, decreto ou calendário oficial).
 */

/** @type {Feriado[]} */
export const feriados = [];
