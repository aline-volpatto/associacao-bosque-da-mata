import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, setDoc } from 'firebase/firestore';
import { deleteObject, getBytes, ref, uploadBytes } from 'firebase/storage';

// AB-125: "documento primeiro, arquivo depois". O comprovante só é enviado por quem já tem
// cadastro pendente que declara o comprovante; recusar apaga documento e arquivo.
// Precisam do emulador (Java 21): rodam só no CI.
const JPEG = { contentType: 'image/jpeg' };

let ambiente;

const USUARIOS = {
  pendente: { papel: 'morador', status: 'pendente', comprovante: true },
  semDeclarar: { papel: 'morador', status: 'pendente' },
  declaraFalso: { papel: 'morador', status: 'pendente', comprovante: false },
  aprovado: { papel: 'morador', status: 'aprovado', comprovante: true },
  admin: { papel: 'administrador', status: 'aprovado', comprovante: true },
};

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: 'demo-bosque', // o mesmo do emulador: o Storage lê o Firestore do projeto do emulators:exec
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
const enviar = (uid) =>
  uploadBytes(ref(ambiente.authenticatedContext(uid).storage(), caminho(uid)), new Uint8Array(10), JPEG);
const lerComoAdmin = (uid) => getBytes(ref(ambiente.authenticatedContext('admin').storage(), caminho(uid)));
const semear = (uid) =>
  ambiente.withSecurityRulesDisabled((ctx) =>
    uploadBytes(ref(ctx.storage(), caminho(uid)), new Uint8Array(10), JPEG),
  );

// Lê sem regras: uma leitura negada e um arquivo que não existe falham do mesmo jeito,
// então a ausência do arquivo é conferida por aqui, não por uma leitura com regras.
async function arquivoExiste(uid) {
  let achou = true;
  await ambiente.withSecurityRulesDisabled(async (ctx) => {
    try {
      await getBytes(ref(ctx.storage(), caminho(uid)));
    } catch {
      achou = false;
    }
  });
  return achou;
}

function exigir(condicao, mensagem) {
  if (!condicao) throw new Error(mensagem);
}

describe('comprovante: só com cadastro pendente que o declara', () => {
  it('pendente com comprovante declarado envia, e o administrador consegue ler', async () => {
    await assertSucceeds(enviar('pendente'));
    await assertSucceeds(lerComoAdmin('pendente'));
  });

  it('quem ainda não tem o documento em usuarios/ não envia, e nada é gravado', async () => {
    await assertFails(enviar('novato'));
    exigir(!(await arquivoExiste('novato')), 'nenhum arquivo deveria ter sido gravado');
  });

  it.each(['semDeclarar', 'declaraFalso'])('%s (pendente sem declarar o comprovante) não envia', async (uid) => {
    await assertFails(enviar(uid));
    exigir(!(await arquivoExiste(uid)), 'nenhum arquivo deveria ter sido gravado');
  });

  it('aprovado não reenvia, mesmo declarando o comprovante', async () => {
    await assertFails(enviar('aprovado'));
    exigir(!(await arquivoExiste('aprovado')), 'nenhum arquivo deveria ter sido gravado');
  });
});

describe('recusa: documento, arquivo, auditoria (nessa ordem)', () => {
  it('com o documento já apagado, o morador não reenvia o arquivo (sem órfão entre as duas operações)', async () => {
    await semear('pendente');
    await ambiente.withSecurityRulesDisabled((ctx) => deleteDoc(doc(ctx.firestore(), 'usuarios', 'pendente')));
    await assertFails(
      uploadBytes(ref(ambiente.authenticatedContext('pendente').storage(), caminho('pendente')), new Uint8Array(20), JPEG),
    );
  });

  it('o administrador apaga o arquivo depois que o documento já foi apagado', async () => {
    await semear('pendente');
    await ambiente.withSecurityRulesDisabled((ctx) => deleteDoc(doc(ctx.firestore(), 'usuarios', 'pendente')));
    await assertSucceeds(deleteObject(ref(ambiente.authenticatedContext('admin').storage(), caminho('pendente'))));
    exigir(!(await arquivoExiste('pendente')), 'o arquivo deveria ter sido apagado');
  });
});

describe('o dono apaga o próprio comprovante só enquanto pendente (exclusão da própria conta)', () => {
  const apagarComo = (uid, alvo) =>
    deleteObject(ref(ambiente.authenticatedContext(uid).storage(), caminho(alvo)));

  it('o pendente apaga o próprio arquivo, e ele some de fato', async () => {
    await semear('pendente');
    await assertSucceeds(apagarComo('pendente', 'pendente'));
    exigir(!(await arquivoExiste('pendente')), 'o arquivo deveria ter sido apagado');
  });

  it('o dono apaga o arquivo e depois o próprio documento (a ordem da exclusão da conta)', async () => {
    await semear('pendente');
    await assertSucceeds(apagarComo('pendente', 'pendente'));
    await assertSucceeds(deleteDoc(doc(ambiente.authenticatedContext('pendente').firestore(), 'usuarios/pendente')));
  });

  it('aprovado não apaga o próprio arquivo', async () => {
    await semear('aprovado');
    await assertFails(apagarComo('aprovado', 'aprovado'));
    exigir(await arquivoExiste('aprovado'), 'o arquivo deveria continuar lá');
  });

  it('outro pendente não apaga o arquivo de alguém', async () => {
    await semear('pendente');
    await assertFails(apagarComo('semDeclarar', 'pendente'));
    exigir(await arquivoExiste('pendente'), 'o arquivo deveria continuar lá');
  });

  it('quem não tem documento não apaga nem o arquivo no próprio caminho', async () => {
    await semear('novato');
    await assertFails(apagarComo('novato', 'novato'));
    exigir(await arquivoExiste('novato'), 'o arquivo deveria continuar lá');
  });

  it('o dono não lê o próprio comprovante (só apaga)', async () => {
    await semear('pendente');
    await assertFails(getBytes(ref(ambiente.authenticatedContext('pendente').storage(), caminho('pendente'))));
    exigir(await arquivoExiste('pendente'), 'o arquivo deveria continuar lá');
  });
});
