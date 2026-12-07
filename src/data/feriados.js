/**
 * Feriados de 2026 e 2027 (nacionais, de Santa Catarina e de Tijucas).
 * A base legal e as pendências de cada data estão em docs/fontes/feriados.md.
 * Pontos facultativos ficam de fora.
 *
 * @typedef {object} Feriado
 * @property {string} data    Data no formato AAAA-MM-DD.
 * @property {string} nome
 * @property {'nacional' | 'estadual' | 'municipal'} esfera
 * @property {string} fonte   URL da fonte oficial (lei, decreto ou calendário oficial).
 */

const LEI_662 = 'https://www.planalto.gov.br/ccivil_03/leis/l0662.htm';
const LEI_6802 = 'https://www.planalto.gov.br/ccivil_03/leis/l6802.htm';
const LEI_14759 = 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14759.htm';
const DECRETO_SC_1374 = 'https://leis.alesc.sc.gov.br/ato-normativo/53811/compilado';
const TJSC_TIJUCAS = 'https://www.tjsc.jus.br/comarcas/tijucas';

const nacional = (data, nome, fonte = LEI_662) => ({ data, nome, esfera: 'nacional', fonte });
const estadual = (data, nome) => ({ data, nome, esfera: 'estadual', fonte: DECRETO_SC_1374 });
const municipal = (data, nome) => ({ data, nome, esfera: 'municipal', fonte: TJSC_TIJUCAS });

/** Datas que se repetem todo ano. */
const feriadosFixos = (ano) => [
  nacional(`${ano}-01-01`, 'Confraternização Universal'),
  municipal(`${ano}-01-20`, 'Dia de São Sebastião, padroeiro de Tijucas'),
  nacional(`${ano}-04-21`, 'Tiradentes'),
  nacional(`${ano}-05-01`, 'Dia do Trabalho'),
  municipal(`${ano}-06-13`, 'Dia do Município de Tijucas'),
  nacional(`${ano}-09-07`, 'Independência do Brasil'),
  nacional(`${ano}-10-12`, 'Nossa Senhora Aparecida', LEI_6802),
  nacional(`${ano}-11-02`, 'Finados'),
  nacional(`${ano}-11-15`, 'Proclamação da República'),
  nacional(`${ano}-11-20`, 'Dia Nacional de Zumbi e da Consciência Negra', LEI_14759),
  nacional(`${ano}-12-25`, 'Natal'),
];

// O feriado de 11 de agosto é transferido por lei para o domingo seguinte.
const DATA_MAGNA = 'Dia de Santa Catarina (Data Magna, transferido de 11/08)';

/** @type {Feriado[]} */
export const feriados = [
  ...feriadosFixos(2026),
  nacional('2026-04-03', 'Paixão de Cristo', DECRETO_SC_1374),
  estadual('2026-08-16', DATA_MAGNA),
  ...feriadosFixos(2027),
  estadual('2027-08-15', DATA_MAGNA),
];
