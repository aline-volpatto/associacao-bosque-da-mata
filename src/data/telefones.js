/**
 * Telefones úteis de Tijucas/SC.
 * Preenchido na AB-017, com a fonte oficial de cada número em docs/fontes/telefones.md.
 *
 * @typedef {object} Telefone
 * @property {string} servico
 * @property {string} numero        Só dígitos.
 * @property {string} categoria     emergência, saúde ou serviços.
 * @property {string} fonte         URL da fonte oficial.
 * @property {string} verificadoEm  Data da verificação, AAAA-MM-DD.
 */

const ANATEL =
  'https://www.gov.br/anatel/pt-br/regulado/numeracao/codigos-nacionais/servicos-de-utilidade-publica-e-de-emergencia';
const SAMAE = 'https://samaetijucas.com.br/';
const CELESC =
  'https://www.celesc.com.br/listagem-noticias/celesc-tera-atendimentos-virtuais-e-por-telefone-durante-feriado-prolongado-de-corpus-christi';

const telefone = (categoria, fonte, servico, numero) => ({
  servico,
  numero,
  categoria,
  fonte,
  verificadoEm: '2026-12-07',
});

/** @type {Telefone[]} */
export const telefones = [
  telefone('emergência', ANATEL, 'Polícia Militar', '190'),
  telefone('emergência', ANATEL, 'SAMU (atendimento médico de urgência)', '192'),
  telefone('emergência', ANATEL, 'Corpo de Bombeiros', '193'),
  telefone('emergência', ANATEL, 'Defesa Civil', '199'),
  telefone('emergência', ANATEL, 'Polícia Civil', '197'),
  telefone('emergência', ANATEL, 'Polícia Rodoviária Federal', '191'),
  telefone('emergência', ANATEL, 'Polícia Rodoviária Estadual', '198'),
  telefone('emergência', ANATEL, 'Disque Denúncia', '181'),
  telefone('emergência', ANATEL, 'Central de Atendimento à Mulher', '180'),
  telefone('emergência', ANATEL, 'Disque Direitos Humanos', '100'),
  telefone('saúde', ANATEL, 'Linha da Vida (Ministério da Saúde)', '188'),
  telefone('serviços', SAMAE, 'SAMAE Tijucas: atendimento (seg. a sex., 8h às 17h)', '4832634065'),
  telefone('serviços', SAMAE, 'SAMAE Tijucas: plantão (sáb., dom. e feriados)', '4832200713'),
  telefone('serviços', SAMAE, 'SAMAE Tijucas: ligação gratuita', '115'),
  telefone('serviços', CELESC, 'Celesc: emergência e falta de energia', '08000480196'),
  telefone('serviços', CELESC, 'Celesc: atendimento comercial', '08000480120'),
];
