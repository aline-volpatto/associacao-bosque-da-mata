import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';
import { deleteObject, getBytes, ref, uploadBytes } from 'firebase/storage';

// Fotos de pet presas ao dono (AB-115). Caminho: pets/{donoUid}/{petId}/{1|2|3}.
// Precisam do emulador (Java 21): rodam só no CI.
const PROJECT_ID = 'demo-bosque';
const LIMITE = 2 * 1024 * 1024;
const JPEG = { contentType: 'image/jpeg' };

let ambiente;

const bytes = (n = 10) => new Uint8Array(n);

const PAPEIS = {
  dono: { papel: 'morador', status: 'aprovado' },
  outro: { papel: 'morador', status: 'aprovado' },
  admin: { papel: 'administrador', status: 'aprovado' },
  dev: { papel: 'desenvolvedor', status: 'aprovado' },
  pendente: { papel: 'morador', status: 'pendente' },
  recusado: { papel: 'morador', status: 'recusado' },
  adminPendente: { papel: 'administrador', status: 'pendente' },
};

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
  await ambiente.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    for (const [uid, dados] of Object.entries(PAPEIS)) {
      await setDoc(doc(db, 'usuarios', uid), dados);
    }
  });
});

beforeEach(async () => {
  await ambiente.clearStorage();
});

afterAll(async () => {
  await ambiente?.cleanup();
});

const storageDe = (uid) =>
  uid
    ? ambiente.authenticatedContext(uid).storage()
    : ambiente.unauthenticatedContext().storage();

const semear = (caminho) =>
  ambiente.withSecurityRulesDisabled((ctx) =>
    uploadBytes(ref(ctx.storage(), caminho), bytes(), JPEG),
  );

const enviar = (uid, caminho, dados = bytes(), meta = JPEG) =>
  uploadBytes(ref(storageDe(uid), caminho), dados, meta);
const ler = (uid, caminho) => getBytes(ref(storageDe(uid), caminho));
const apagar = (uid, caminho) => deleteObject(ref(storageDe(uid), caminho));

const caminho = 'pets/dono/pet1/1';
const SEM_ACESSO = [null, 'pendente', 'recusado', 'adminPendente', 'sem-documento'];

describe('fotos de pet presas ao dono', () => {
  it('o dono aprovado envia as fotos 1 a 3 e sobrescreve a própria', async () => {
    for (const n of ['1', '2', '3']) {
      await assertSucceeds(enviar('dono', `pets/dono/pet1/${n}`));
    }
    await assertSucceeds(enviar('dono', caminho));
  });

  it('administrador e desenvolvedor aprovados enviam no pet de qualquer dono', async () => {
    await assertSucceeds(enviar('admin', caminho));
    await assertSucceeds(enviar('dev', caminho));
  });

  it('outro morador aprovado não cria nem sobrescreve foto de pet alheio', async () => {
    await assertFails(enviar('outro', caminho));
    await semear(caminho);
    await assertFails(enviar('outro', caminho));
  });

  it('anônimo, pendente, recusado, administrador pendente e sem documento não enviam', async () => {
    for (const uid of SEM_ACESSO) {
      await assertFails(enviar(uid, caminho));
    }
  });

  it('dono que não está aprovado não envia no próprio caminho', async () => {
    for (const uid of ['pendente', 'recusado', 'adminPendente', 'sem-documento']) {
      await assertFails(enviar(uid, `pets/${uid}/pet1/1`));
    }
    await assertFails(enviar(null, caminho));
  });

  it('o caminho antigo, sem uid do dono, fica negado para todos', async () => {
    for (const c of ['pets/pet1/1', 'pets/dono/1']) {
      for (const uid of ['dono', 'admin', 'dev']) {
        await assertFails(enviar(uid, c));
      }
    }
  });

  it('recusa índice 4, 0, zero à esquerda e nomes fora do padrão, até do dono', async () => {
    for (const c of [
      'pets/dono/pet1/4',
      'pets/dono/pet1/0',
      'pets/dono/pet1/01',
      'pets/dono/pet1/foto.jpg',
      'pets/dono/pet1/1/2',
    ]) {
      await assertFails(enviar('dono', c));
      await assertFails(enviar('admin', c));
    }
  });

  it('recusa tipo, SVG e tamanho, até do dono', async () => {
    await assertFails(enviar('dono', caminho, bytes(), { contentType: 'application/pdf' }));
    await assertFails(enviar('dono', caminho, bytes(), { contentType: 'text/html' }));
    await assertFails(enviar('dono', caminho, bytes(), { contentType: 'image/svg+xml' }));
    await assertSucceeds(enviar('dono', caminho, bytes(LIMITE)));
    await assertFails(enviar('dono', caminho, bytes(LIMITE + 1)));
  });

  it('só quem é aprovado lê, de qualquer dono', async () => {
    await semear(caminho);
    for (const uid of ['dono', 'outro', 'admin', 'dev']) {
      await assertSucceeds(ler(uid, caminho));
    }
    for (const uid of SEM_ACESSO) {
      await assertFails(ler(uid, caminho));
    }
  });

  it('o dono, o administrador e o desenvolvedor apagam; outro morador não', async () => {
    await semear(caminho);
    await assertFails(apagar('outro', caminho));
    for (const uid of SEM_ACESSO) {
      await assertFails(apagar(uid, caminho));
    }
    await assertSucceeds(apagar('dono', caminho));
    await semear(caminho);
    await assertSucceeds(apagar('admin', caminho));
    await semear(caminho);
    await assertSucceeds(apagar('dev', caminho));
  });

  it('o caminho antigo pets/{petId}/{n} não lê nem apaga, nem para quem tem acesso', async () => {
    for (const c of ['pets/pet1/1', 'pets/pet1/2']) {
      await semear(c);
      for (const uid of ['dono', 'outro', 'admin', 'dev', ...SEM_ACESSO]) {
        await assertFails(ler(uid, c));
        await assertFails(apagar(uid, c));
      }
    }
  });

  it('não apaga fora dos índices 1 a 3', async () => {
    await semear('pets/dono/pet1/4');
    await assertFails(apagar('dono', 'pets/dono/pet1/4'));
    await assertFails(apagar('admin', 'pets/dono/pet1/4'));
  });
});
