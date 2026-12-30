import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

// AB-117 (S8 e S9): campos permitidos em eventos e leitura de evento inexistente.
// Precisam do emulador (Java 21): rodam só no CI.
const PROJECT_ID = 'demo-bosque';

let ambiente;

const USUARIOS = {
  morador: { papel: 'morador', status: 'aprovado' },
  pendente: { papel: 'morador', status: 'pendente' },
  admin: { papel: 'administrador', status: 'aprovado' },
  dev: { papel: 'desenvolvedor', status: 'aprovado' },
};

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

beforeEach(async () => {
  await ambiente.clearFirestore();
  await ambiente.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    for (const [uid, dados] of Object.entries(USUARIOS)) {
      await setDoc(doc(db, 'usuarios', uid), dados);
    }
    await setDoc(doc(db, 'eventos/existente'), { titulo: 'Natal', visibilidade: 'aberto' });
  });
});

afterAll(async () => {
  await ambiente?.cleanup();
});

const como = (uid) =>
  uid === null
    ? ambiente.unauthenticatedContext().firestore()
    : ambiente.authenticatedContext(uid).firestore();

describe('eventos: campos permitidos (hasOnly)', () => {
  const completo = {
    titulo: 'Natal do Bosque',
    visibilidade: 'aberto',
    data: '2026-12-13',
    hora: '10:00',
    local: 'Lagoa do Bosque',
    detalhes: ['Levar uma bebida.'],
  };

  it.each(['admin', 'dev'])('%s cria evento só com campos conhecidos', async (uid) => {
    await assertSucceeds(setDoc(doc(como(uid), 'eventos/novo'), completo));
    await assertSucceeds(setDoc(doc(como(uid), 'eventos/minimo'), { titulo: 'X', visibilidade: 'moradores' }));
  });

  it.each(['admin', 'dev'])('%s não cria evento com campo extra', async (uid) => {
    await assertFails(setDoc(doc(como(uid), 'eventos/novo'), { ...completo, papel: 'desenvolvedor' }));
    await assertFails(setDoc(doc(como(uid), 'eventos/novo'), { titulo: 'X', visibilidade: 'aberto', extra: 1 }));
  });

  it.each(['admin', 'dev'])('%s não altera evento incluindo campo extra', async (uid) => {
    await assertSucceeds(updateDoc(doc(como(uid), 'eventos/existente'), { local: 'Lagoa' }));
    await assertFails(updateDoc(doc(como(uid), 'eventos/existente'), { extra: 'x' }));
  });

  it('morador não cria evento, nem com campos válidos', async () => {
    await assertFails(setDoc(doc(como('morador'), 'eventos/novo'), completo));
  });
});

describe('eventos: leitura de documento inexistente', () => {
  it.each(['admin', 'dev'])('%s lê evento inexistente sem erro (documento vazio)', async (uid) => {
    const snap = await assertSucceeds(getDoc(doc(como(uid), 'eventos/nao-existe')));
    if (snap.exists()) throw new Error('o documento não deveria existir');
  });

  it.each([null, 'pendente', 'morador'])('%s não lê evento inexistente', async (uid) => {
    await assertFails(getDoc(doc(como(uid), 'eventos/nao-existe')));
  });
});
