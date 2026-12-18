import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { eventos } from './eventos.js';

// Contrato manual (AB-124): a lista `hasOnly` de `eventos` em firestore.rules deve
// listar os campos de src/data/eventos.js que vão ao Firestore. Este teste roda em
// `npm test` (sem emulador) e quebra se uma das duas listas mudar sozinha.
const NAO_VAI_AO_FIRESTORE = ['slug']; // só âncora da página
const SO_NO_FIRESTORE = ['visibilidade']; // controle de acesso, não existe no modelo local

function camposDaRegra() {
  const regras = readFileSync('firestore.rules', 'utf8');
  const bloco = regras.slice(regras.indexOf('match /eventos/{id}'));
  const achado = bloco.match(/request\.resource\.data\.keys\(\)\.hasOnly\(\[([^\]]*)\]\)/);
  if (!achado) throw new Error('hasOnly de eventos não encontrado em firestore.rules');
  return [...achado[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

describe('contrato entre eventos.js e a regra de eventos', () => {
  it('a regra lista exatamente os campos do modelo (menos slug, mais visibilidade)', () => {
    const doModelo = Object.keys(eventos[0])
      .filter((c) => !NAO_VAI_AO_FIRESTORE.includes(c))
      .concat(SO_NO_FIRESTORE);
    expect(camposDaRegra().sort()).toEqual(doModelo.sort());
  });

  it('todos os eventos têm as mesmas chaves do primeiro', () => {
    const chaves = Object.keys(eventos[0]).sort();
    for (const e of eventos) expect(Object.keys(e).sort()).toEqual(chaves);
  });
});
