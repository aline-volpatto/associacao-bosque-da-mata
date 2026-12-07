// Serviços do Bosque: lista de prestadores trazida do repositório servicos-do-bairro (AB-041).
// O site de origem continua no ar: um cadastro novo ou alterado precisa entrar nos dois.
import rawKeywords from '../data/servicos/palavras-chave.json';
import rawProfessionals from '../data/servicos/profissionais.json';
import { findById, getCategories, prepareCategoryKeywords, prepareProfessionals } from '../lib/servicos/professionals.js';

const professionals = prepareProfessionals(rawProfessionals, prepareCategoryKeywords(rawKeywords));

export async function getProfissionais() {
  return structuredClone(professionals);
}

export async function getCategoriasDeServicos() {
  return getCategories(professionals);
}

export async function getProfissional(id) {
  const professional = findById(professionals, id);
  return professional && structuredClone(professional);
}
