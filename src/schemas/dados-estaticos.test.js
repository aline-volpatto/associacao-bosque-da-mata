// Todo dado estático de src/data passa pelos mesmos esquemas que a fonte futura (Firestore) terá de respeitar.
// Os títulos não citam nomes de pessoas: a saída do CI é pública.
import { z } from 'zod';
import { eventos } from '../data/eventos.js';
import { feriados } from '../data/feriados.js';
import { parceiros } from '../data/parceiros.js';
import { pets } from '../data/pets.js';
import { reunioes } from '../data/reunioes.js';
import { telefones } from '../data/telefones.js';
import rawKeywords from '../data/servicos/palavras-chave.json';
import rawProfessionals from '../data/servicos/profissionais.json';
import { explainProfessionals, prepareCategoryKeywords, prepareProfessionals } from '../lib/servicos/professionals.js';
import {
  categoriaServicosSchema,
  eventoSchema,
  feriadoSchema,
  palavrasChaveSchema,
  parceiroSchema,
  petSchema,
  profissionalBrutoEstritoSchema,
  profissionalSchema,
  reunioesSchema,
  telefoneSchema,
} from './entidades.js';

/** Mensagem que diz onde está o erro: posição na lista e campo, nunca o conteúdo. */
function problemas(schema, lista) {
  return lista.flatMap((item, indice) => {
    const r = schema.safeParse(item);
    return r.success ? [] : r.error.issues.map((i) => `item ${indice + 1}, ${i.path.join('.') || '(raiz)'}: ${i.message}`);
  });
}

const repetidos = (valores) => valores.filter((v, i) => valores.indexOf(v) !== i);

describe.each([
  ['eventos', eventoSchema, eventos],
  ['feriados', feriadoSchema, feriados],
  ['telefones', telefoneSchema, telefones],
  ['parceiros', parceiroSchema, parceiros],
  ['pets', petSchema, pets],
])('dado estático: %s', (_, schema, lista) => {
  it('tem itens e todos valem no esquema', () => {
    expect(lista.length).toBeGreaterThan(0);
    expect(problemas(schema, lista)).toEqual([]);
  });
});

describe('dado estático: unicidade', () => {
  it.each([
    ['eventos', eventos.map((e) => e.slug)],
    ['parceiros', parceiros.map((p) => p.slug)],
    ['pets', pets.map((p) => p.slug)],
    ['feriados (data e nome)', feriados.map((f) => `${f.data} ${f.nome}`)],
    ['telefones (número e serviço)', telefones.map((t) => `${t.numero} ${t.servico}`)],
  ])('%s não tem repetidos', (_, chaves) => {
    expect(repetidos(chaves)).toEqual([]);
  });
});

describe('dado estático: reuniões', () => {
  it('vale no esquema', () => {
    expect(reunioesSchema.safeParse(reunioes).error?.issues ?? []).toEqual([]);
  });
});

describe('dado estático: profissionais', () => {
  it('nenhum cadastro seria descartado em silêncio (id inválido, campo fora da regra, id repetido)', () => {
    expect(explainProfessionals(rawProfessionals)).toEqual([]);
  });

  it('cada cadastro vale no esquema estrito (sem campos além dos previstos)', () => {
    expect(problemas(profissionalBrutoEstritoSchema, rawProfessionals)).toEqual([]);
  });

  it('prepareProfessionals não perde ninguém e entrega no esquema', () => {
    const prontos = prepareProfessionals(rawProfessionals, prepareCategoryKeywords(rawKeywords));
    expect(prontos).toHaveLength(rawProfessionals.length);
    expect(problemas(profissionalSchema, prontos)).toEqual([]);
  });

  it('palavras-chave.json vale no esquema', () => {
    expect(palavrasChaveSchema.safeParse(rawKeywords).error?.issues ?? []).toEqual([]);
  });

  it('o esquema de categoria aceita o formato entregue', () => {
    expect(categoriaServicosSchema.safeParse({ nome: 'A', slug: 'a', total: 1 }).success).toBe(true);
    expect(z.array(categoriaServicosSchema).safeParse([]).success).toBe(true);
  });
});

describe('o teste acusa de verdade (cada mudança quebra um esquema)', () => {
  it('id inválido de profissional vira erro com índice e id', () => {
    const lista = [...rawProfessionals.slice(0, 2), { ...rawProfessionals[0], id: 'Ruim_1' }];
    const [achado, ...resto] = explainProfessionals(lista);
    expect(resto).toEqual([]);
    expect(achado).toMatchObject({ index: 2, id: 'Ruim_1' });
    expect(achado.problems[0]).toMatch(/^id:/);
  });

  it('id repetido é acusado', () => {
    const [primeiro] = rawProfessionals;
    expect(explainProfessionals([primeiro, { ...primeiro }])).toEqual([
      { index: 1, id: primeiro.id, problems: ['id repetido'] },
    ]);
  });

  it('evento com data inexistente é acusado', () => {
    expect(problemas(eventoSchema, [{ ...eventos[0], data: '2026-02-30' }])).toHaveLength(1);
  });

  it('palavras-chave inválidas são acusadas', () => {
    expect(palavrasChaveSchema.safeParse({ ...rawKeywords, Pedreiro: [] }).success).toBe(false);
  });
});
