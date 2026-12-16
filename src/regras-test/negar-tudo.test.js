import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, it } from 'vitest';
import {
  assertFails,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getBytes, ref, uploadString } from 'firebase/storage';

// Projeto fictício (prefixo demo-): nada aqui toca um projeto real.
const PROJECT_ID = 'demo-bosque';

let ambiente;

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
});

afterAll(async () => {
  await ambiente?.cleanup();
});

describe('regras iniciais: negar tudo', () => {
  it('Firestore nega leitura a visitante sem login', async () => {
    const db = ambiente.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, 'qualquer/documento')));
  });

  it('Firestore nega escrita a visitante sem login', async () => {
    const db = ambiente.unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(db, 'qualquer/documento'), { a: 1 }));
  });

  it('Firestore nega leitura e escrita até a usuário autenticado', async () => {
    const db = ambiente.authenticatedContext('morador-teste').firestore();
    await assertFails(getDoc(doc(db, 'qualquer/documento')));
    await assertFails(setDoc(doc(db, 'qualquer/documento'), { a: 1 }));
  });

  it('Storage nega leitura a visitante sem login', async () => {
    const storage = ambiente.unauthenticatedContext().storage();
    await assertFails(getBytes(ref(storage, 'qualquer/arquivo.txt')));
  });

  it('Storage nega escrita a visitante sem login', async () => {
    const storage = ambiente.unauthenticatedContext().storage();
    await assertFails(uploadString(ref(storage, 'qualquer/arquivo.txt'), 'oi'));
  });

  it('Storage nega leitura e escrita até a usuário autenticado', async () => {
    const storage = ambiente.authenticatedContext('morador-teste').storage();
    await assertFails(getBytes(ref(storage, 'qualquer/arquivo.txt')));
    await assertFails(uploadString(ref(storage, 'qualquer/arquivo.txt'), 'oi'));
  });
});
