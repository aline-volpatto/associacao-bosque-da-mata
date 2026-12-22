import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';

// AB-117 (S7): o comprovante só é criado ou alterado enquanto o cadastro está pendente.
// Precisam do emulador (Java 21): rodam só no CI.
const PROJECT_ID = 'demo-bosque';
const JPEG = { contentType: 'image/jpeg' };

let ambiente;

const USUARIOS = {
  // AB-125: todos declaram o comprovante, para que só o status decida o resultado destes testes.
  pendente: { papel: 'morador', status: 'pendente', comprovante: true },
  recusado: { papel: 'morador', status: 'recusado', comprovante: true },
  aprovado: { papel: 'morador', status: 'aprovado', comprovante: true },
  admin: { papel: 'administrador', status: 'aprovado', comprovante: true },
};

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
});

beforeEach(async () => {
  await ambiente.clearStorage();
  await ambiente.clearFirestore();
  await ambiente.withSecurityRulesDisabled(async (ctx) => {
    for (const [uid, dados] of Object.entries(USUARIOS)) {
      await setDoc(doc(ctx.firestore(), 'usuarios', uid), dados);
    }
  });
});

afterAll(async () => {
  await ambiente?.cleanup();
});

const caminho = (uid) => `comprovantes/${uid}/comprovante`;
const enviar = (uid, dados = new Uint8Array(10)) =>
  uploadBytes(ref(ambiente.authenticatedContext(uid).storage(), caminho(uid)), dados, JPEG);
const semear = (uid) =>
  ambiente.withSecurityRulesDisabled((ctx) =>
    uploadBytes(ref(ctx.storage(), caminho(uid)), new Uint8Array(10), JPEG),
  );
const mudarStatus = (uid, status) =>
  ambiente.withSecurityRulesDisabled((ctx) =>
    setDoc(doc(ctx.firestore(), 'usuarios', uid), { ...USUARIOS[uid], status }),
  );

describe('comprovante: só com cadastro pendente', () => {
  it('pendente cria e depois substitui o próprio comprovante', async () => {
    await assertSucceeds(enviar('pendente'));
    await assertSucceeds(enviar('pendente', new Uint8Array(20)));
  });

  it('quem ainda não tem documento em usuarios/ não envia (AB-125: o documento vem antes)', async () => {
    await assertFails(enviar('novato'));
  });

  it('recusado não cria comprovante', async () => {
    await assertFails(enviar('recusado'));
  });

  it('aprovado não cria comprovante', async () => {
    await assertFails(enviar('aprovado'));
  });

  it('recusado não substitui um comprovante já enviado', async () => {
    await semear('recusado');
    await assertFails(enviar('recusado', new Uint8Array(20)));
  });

  it('aprovado não substitui um comprovante já enviado', async () => {
    await semear('aprovado');
    await assertFails(enviar('aprovado', new Uint8Array(20)));
  });

  it('o envio é aceito antes da decisão e recusado depois dela', async () => {
    await assertSucceeds(enviar('pendente'));
    await mudarStatus('pendente', 'aprovado');
    await assertFails(enviar('pendente', new Uint8Array(20)));
    await mudarStatus('pendente', 'recusado');
    await assertFails(enviar('pendente', new Uint8Array(20)));
  });

  it('administrador aprovado não envia nem no próprio caminho', async () => {
    await assertFails(enviar('admin'));
  });
});
