// Único ponto de acesso a dados das páginas. Na Entrega 2, estes serviços passam a ler do Firebase (ver backend.js).
export { getEventos, getEvento } from './eventos.js';
export { getFeriados } from './feriados.js';
export { getTelefones } from './telefones.js';
export { getParceiros } from './parceiros.js';
export { getReunioes } from './reunioes.js';
export { getProfissionais, getCategoriasDeServicos, getProfissional } from './servicos.js';
export { getPets, getPet } from './pets.js';
export { submitExemplo } from './formularios.js';
