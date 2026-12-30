// Único ponto de acesso a dados das páginas.
// CONTRATO (AB-120), igual para a fonte estática e para o Firestore: um item que não existe vem como
// null (getEvento, getPet, getProfissional); uma lista sem resultado vem como [] (getFeriados do ano
// sem dados); nunca undefined. O formato de cada entidade está em src/schemas/entidades.js e é
// conferido por src/services/contrato.test.js. Na Entrega 2, estes serviços passam a ler do Firebase (ver backend.js).
export { getEventos, getEvento } from './eventos.js';
export { getFeriados } from './feriados.js';
export { getTelefones } from './telefones.js';
export { getParceiros } from './parceiros.js';
export { getReunioes } from './reunioes.js';
export { getProfissionais, getCategoriasDeServicos, getProfissional } from './servicos.js';
export { getPets, getPet } from './pets.js';
export { submitExemplo } from './formularios.js';
