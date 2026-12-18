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

describe('recusa: apaga o arquivo e depois o documento', () => {
  it('o administrador apaga o arquivo e, em seguida, o documento do pendente (a ordem do fluxo)', async () => {
    await semear('pendente');
    await assertSucceeds(lerComoAdmin('pendente'));
    await assertSucceeds(deleteObject(ref(ambiente.authenticatedContext('admin').storage(), caminho('pendente'))));
    exigir(!(await arquivoExiste('pendente')), 'o arquivo deveria ter sido apagado');
    await ambiente.withSecurityRulesDisabled((ctx) => deleteDoc(doc(ctx.firestore(), 'usuarios', 'pendente')));
  });

  it('o próprio pendente não apaga o arquivo (quem recusa é o administrador)', async () => {
    await semear('pendente');
    await assertFails(deleteObject(ref(ambiente.authenticatedContext('pendente').storage(), caminho('pendente'))));
    exigir(await arquivoExiste('pendente'), 'o arquivo deveria continuar lá');
  });

  it('o administrador ainda apaga o arquivo depois que o documento já foi apagado', async () => {
    await semear('pendente');
    await ambiente.withSecurityRulesDisabled((ctx) => deleteDoc(doc(ctx.firestore(), 'usuarios', 'pendente')));
    await assertSucceeds(deleteObject(ref(ambiente.authenticatedContext('admin').storage(), caminho('pendente'))));
    exigir(!(await arquivoExiste('pendente')), 'o arquivo deveria ter sido apagado');
  });
});
