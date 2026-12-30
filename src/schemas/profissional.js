// Esquema do cadastro de profissional (bruto), separado dos demais de propósito: é o único usado em
// tempo de execução (isValidProfessional), e assim o site público não carrega os esquemas das outras
// entidades. Ver o cabeçalho de entidades.js.
import { z } from 'zod';
import { idSchema } from './id.js';
import { isValidId } from '../lib/servicos/id.js';
import { normalizePhone } from '../lib/servicos/phone.js';

const texto = (max) => z.string().trim().min(1).max(max);

// Profissional: limites do cadastro (iguais aos do site de origem, servicos-do-bairro).
const LIMITES = { nome: 80, categoria: 40, descricao: 80, categorias: 5, telefones: 3, palavra: 40, palavras: 20 };

/** Lista de palavras-chave de busca (de um cadastro ou de uma categoria). */
export const palavrasChaveListaSchema = z.array(texto(LIMITES.palavra)).min(1).max(LIMITES.palavras);

const profissionalBrutoShape = {
  // O JSON antigo aceitava id numérico; vale o mesmo critério do id em texto.
  id: z.union([idSchema, z.number().refine((n) => isValidId(String(n)), 'id numérico inválido')]),
  nome: texto(LIMITES.nome),
  categorias: z.array(texto(LIMITES.categoria)).min(1).max(LIMITES.categorias),
  telefones: z
    .array(z.string().refine((t) => normalizePhone(t) !== '', 'telefone brasileiro inválido'))
    .min(1)
    .max(LIMITES.telefones),
  descricao: texto(LIMITES.descricao).optional(),
  whatsapp: z.boolean().optional(),
  palavrasChave: palavrasChaveListaSchema.optional(),
};

/**
 * Um cadastro como vem do JSON (profissionais.json). Aceita campos a mais, para uma fonte
 * futura poder acrescentar dados sem derrubar a lista; o teste do dado estático usa a versão estrita.
 */
export const profissionalBrutoSchema = z.object(profissionalBrutoShape);
export const profissionalBrutoEstritoSchema = z.strictObject(profissionalBrutoShape);

