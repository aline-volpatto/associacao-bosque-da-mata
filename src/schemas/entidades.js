// Um esquema zod por entidade do site: a descrição exata de cada dado que os serviços entregam.
// É o contrato entre a fonte (hoje src/data/, amanhã o Firestore) e as páginas.
//
// Onde são usados (decisão AB-120):
// - nos testes (src/schemas/*.test.js): todo dado estático e toda resposta dos serviços passa por aqui;
// - em tempo de execução, só no cadastro de profissionais (isValidProfessional), onde a regra já existia
//   e o descarte de um cadastro ruim mantém o site no ar. As demais entidades NÃO são validadas no
//   navegador: um dado inválido de uma fonte futura não pode derrubar a página.
//
// As regras de id vêm de lib/servicos/id.js, a mesma que o pré-renderizador usa.
// O cadastro de profissional mora em profissional.js (ver lá) e é reexportado aqui.
import { z } from 'zod';
import { idSchema } from './id.js';
import { palavrasChaveListaSchema } from './profissional.js';
import { ESPECIES_PET, SITUACOES_PET } from '../lib/validation/schemas.js';

export { idSchema };

/** Data AAAA-MM-DD que existe no calendário (recusa 2026-02-30). */
export const dataSchema = z.iso.date();
/** Hora HH:MM, de 00:00 a 23:59. */
export const horaSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
/** Endereço https (fontes oficiais). */
export const urlHttpsSchema = z.url({ protocol: /^https$/ });

const textoLivre = z.string().trim().min(1);

export const eventoSchema = z.strictObject({
  slug: idSchema,
  titulo: textoLivre,
  data: dataSchema,
  hora: horaSchema,
  local: textoLivre,
  detalhes: z.array(textoLivre),
});

export const feriadoSchema = z.strictObject({
  data: dataSchema,
  nome: textoLivre,
  esfera: z.enum(['nacional', 'estadual', 'municipal']),
  fonte: urlHttpsSchema,
});

export const telefoneSchema = z.strictObject({
  servico: textoLivre,
  numero: z.string().regex(/^\d{3,11}$/, 'só dígitos, de 3 a 11'),
  categoria: z.enum(['emergência', 'saúde', 'serviços']),
  fonte: urlHttpsSchema,
  verificadoEm: dataSchema,
});

export const parceiroSchema = z.strictObject({
  slug: idSchema,
  nome: textoLivre,
  descricao: textoLivre,
  exemplo: z.boolean(),
});

export const petSchema = z.strictObject({
  slug: idSchema,
  situacao: z.enum(SITUACOES_PET.map((s) => s.value)),
  especie: z.enum(ESPECIES_PET.map((e) => e.value)),
  descricao: textoLivre,
  local: textoLivre.optional(),
  fotos: z.array(z.strictObject({ src: textoLivre, alt: textoLivre })),
  exemplo: z.boolean(),
});

export const pautaSchema = z.strictObject({ titulo: textoLivre, explicacao: textoLivre });

export const reuniaoSchema = z.strictObject({
  slug: idSchema,
  data: dataSchema,
  hora: horaSchema,
  pautas: z.array(pautaSchema),
  exemplo: z.boolean(),
});

export const reuniaoAnteriorSchema = z.strictObject({ slug: idSchema, data: dataSchema });

/** O que `getReunioes()` devolve: a próxima (ou null) e as anteriores. */
export const reunioesSchema = z.strictObject({
  proxima: reuniaoSchema.nullable(),
  anteriores: z.array(reuniaoAnteriorSchema),
});

/** Mapa categoria -> palavras-chave (palavras-chave.json); chaves com "_" são comentários. */
export const palavrasChaveSchema = z.record(z.string(), z.unknown()).superRefine((mapa, ctx) => {
  for (const [categoria, lista] of Object.entries(mapa)) {
    if (categoria.startsWith('_')) continue;
    if (!palavrasChaveListaSchema.safeParse(lista).success) {
      ctx.addIssue({ code: 'custom', path: [categoria], message: 'lista de palavras-chave inválida' });
    }
  }
});

/** O profissional como os serviços o entregam (depois de limpo, com slugs e telefones só com dígitos). */
export const profissionalSchema = z.strictObject({
  id: idSchema,
  nome: textoLivre,
  descricao: z.string(),
  categorias: z.array(z.strictObject({ nome: textoLivre, slug: idSchema })).min(1),
  telefones: z.array(z.string().regex(/^[1-9][1-9](9\d{8}|[2-5]\d{7})$/)).min(1),
  temWhatsApp: z.boolean(),
  palavrasChave: z.array(z.string()),
});

/** Categoria de serviços, como `getCategoriasDeServicos()` entrega. */
export const categoriaServicosSchema = z.strictObject({
  nome: textoLivre,
  slug: idSchema,
  total: z.number().int().positive(),
});

export * from './profissional.js';
