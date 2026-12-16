import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';
import { deleteObject, getBytes, ref, uploadBytes } from 'firebase/storage';

// Regras do Storage (AB-079). Precisam do emulador (Java 21): rodam só no CI.
const PROJECT_ID = 'demo-bosque';
const LIMITE = 2 * 1024 * 1024;
const JPEG = { contentType: 'image/jpeg' };

let ambiente;

const bytes = (n = 10) => new Uint8Array(n);

const PAPEIS = {
  morador: { papel: 'morador', status: 'aprovado' },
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
  // Usuários fixos; o documento em usuarios/{uid} é a fonte do papel.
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

const TODOS = [null, 'pendente', 'recusado', 'adminPendente', 'morador', 'admin', 'dev'];

describe('comprovante de residência', () => {
  const caminho = 'comprovantes/novato/comprovante';

  it('quem se cadastra envia o próprio comprovante (sem documento de papel ainda)', async () => {
    await assertSucceeds(enviar('novato', caminho));
  });

  it('usuário pendente envia o próprio comprovante', async () => {
    await assertSucceeds(enviar('pendente', 'comprovantes/pendente/comprovante'));
  });

  it('não envia no caminho de outra pessoa, nem como administrador', async () => {
    await assertFails(enviar('outro', caminho));
    await assertFails(enviar('admin', caminho));
    await assertFails(enviar('dev', caminho));
  });

  it('anônimo não envia', async () => {
    await assertFails(enviar(null, caminho));
  });

  it('recusa nome ou caminho fora do padrão', async () => {
    await assertFails(enviar('novato', 'comprovantes/novato/outro.jpg'));
    await assertFails(enviar('novato', 'comprovantes/novato/sub/comprovante'));
    await assertFails(enviar('novato', 'comprovantes/comprovante'));
  });

  it('recusa tipo que não é imagem', async () => {
    for (const contentType of ['application/pdf', 'text/html', 'application/octet-stream']) {
      await assertFails(enviar('novato', caminho, bytes(), { contentType }));
    }
  });

  it('recusa SVG (pode carregar script)', async () => {
    await assertFails(enviar('novato', caminho, bytes(), { contentType: 'image/svg+xml' }));
  });

  it('aceita exatamente 2 MB e recusa 2 MB + 1 byte', async () => {
    await assertSucceeds(enviar('novato', caminho, bytes(LIMITE)));
    await assertFails(enviar('novato', caminho, bytes(LIMITE + 1)));
  });

  it('só administrador e desenvolvedor aprovados leem', async () => {
    await semear(caminho);
    await assertSucceeds(ler('admin', caminho));
    await assertSucceeds(ler('dev', caminho));
    for (const uid of [null, 'novato', 'pendente', 'recusado', 'adminPendente', 'morador']) {
      await assertFails(ler(uid, caminho));
    }
  });

  it('só administrador e desenvolvedor aprovados apagam', async () => {
    await semear(caminho);
    for (const uid of [null, 'novato', 'pendente', 'recusado', 'adminPendente', 'morador']) {
      await assertFails(apagar(uid, caminho));
    }
    await assertSucceeds(apagar('admin', caminho));
    await semear(caminho);
    await assertSucceeds(apagar('dev', caminho));
  });
});

describe('fotos de pet', () => {
  const caminho = 'pets/pet1/1';

  it('morador, administrador e desenvolvedor aprovados enviam as fotos 1 a 3', async () => {
    for (const uid of ['morador', 'admin', 'dev']) {
      for (const n of ['1', '2', '3']) {
        await assertSucceeds(enviar(uid, `pets/pet1/${n}`));
      }
    }
  });

  it('anônimo, pendente, recusado, sem documento e administrador pendente não enviam', async () => {
    for (const uid of [null, 'pendente', 'recusado', 'adminPendente', 'sem-documento']) {
      await assertFails(enviar(uid, caminho));
    }
  });

  it('recusa índice 4, 0 e nomes fora do padrão', async () => {
    for (const c of ['pets/pet1/4', 'pets/pet1/0', 'pets/pet1/01', 'pets/pet1/foto.jpg', 'pets/pet1/1/2', 'pets/1']) {
      await assertFails(enviar('morador', c));
    }
  });

  it('recusa tipo, SVG e tamanho', async () => {
    await assertFails(enviar('morador', caminho, bytes(), { contentType: 'application/pdf' }));
    await assertFails(enviar('morador', caminho, bytes(), { contentType: 'text/html' }));
    await assertFails(enviar('morador', caminho, bytes(), { contentType: 'image/svg+xml' }));
    await assertSucceeds(enviar('morador', caminho, bytes(LIMITE)));
    await assertFails(enviar('morador', caminho, bytes(LIMITE + 1)));
  });

  it('só quem é aprovado lê', async () => {
    await semear(caminho);
    for (const uid of ['morador', 'admin', 'dev']) {
      await assertSucceeds(ler(uid, caminho));
    }
    for (const uid of [null, 'pendente', 'recusado', 'adminPendente']) {
      await assertFails(ler(uid, caminho));
    }
  });

  it('morador não apaga; administrador e desenvolvedor apagam', async () => {
    await semear(caminho);
    await assertFails(apagar('morador', caminho));
    await assertFails(apagar(null, caminho));
    await assertSucceeds(apagar('admin', caminho));
    await semear(caminho);
    await assertSucceeds(apagar('dev', caminho));
  });
});

describe('fotos de evento', () => {
  const foto = 'eventos/natal/fotos/1';
  const mini = 'eventos/natal/miniaturas/1';

  it('administrador e desenvolvedor aprovados enviam fotos e miniaturas, índices 1 a 30', async () => {
    for (const uid of ['admin', 'dev']) {
      for (const c of [foto, mini, 'eventos/natal/fotos/30', 'eventos/natal/miniaturas/30', 'eventos/natal/fotos/17']) {
        await assertSucceeds(enviar(uid, c));
      }
    }
  });

  it('os demais papéis não enviam', async () => {
    for (const uid of [null, 'pendente', 'recusado', 'adminPendente', 'morador']) {
      await assertFails(enviar(uid, foto));
      await assertFails(enviar(uid, mini));
    }
  });

  it('recusa índice 0, 31 e nomes fora do padrão', async () => {
    for (const c of [
      'eventos/natal/fotos/0',
      'eventos/natal/fotos/31',
      'eventos/natal/fotos/01',
      'eventos/natal/fotos/100',
      'eventos/natal/fotos/1.jpg',
      'eventos/natal/outra/1',
      'eventos/natal/1',
      'eventos/natal/fotos/1/extra',
    ]) {
      await assertFails(enviar('admin', c));
    }
  });

  it('recusa tipo, SVG e tamanho', async () => {
    await assertFails(enviar('admin', foto, bytes(), { contentType: 'application/pdf' }));
    await assertFails(enviar('admin', foto, bytes(), { contentType: 'text/html' }));
    await assertFails(enviar('admin', foto, bytes(), { contentType: 'image/svg+xml' }));
    await assertSucceeds(enviar('admin', foto, bytes(LIMITE)));
    await assertFails(enviar('admin', foto, bytes(LIMITE + 1)));
  });

  it('só moradores aprovados (e acima) leem fotos e miniaturas', async () => {
    await semear(foto);
    await semear(mini);
    for (const uid of ['morador', 'admin', 'dev']) {
      await assertSucceeds(ler(uid, foto));
      await assertSucceeds(ler(uid, mini));
    }
    for (const uid of [null, 'pendente', 'recusado', 'adminPendente', 'sem-documento']) {
      await assertFails(ler(uid, foto));
      await assertFails(ler(uid, mini));
    }
  });

  it('morador não apaga; administrador e desenvolvedor apagam', async () => {
    await semear(foto);
    await assertFails(apagar('morador', foto));
    await assertSucceeds(apagar('admin', foto));
    await semear(foto);
    await assertSucceeds(apagar('dev', foto));
  });
});

describe('qualquer outro caminho é negado', () => {
  const outros = ['qualquer/arquivo.jpg', 'fotos/1', 'usuarios/morador/avatar', 'eventos/natal', 'pets/pet1'];

  it('ninguém envia, lê nem apaga, nem como desenvolvedor', async () => {
    for (const c of outros) {
      await semear(c);
      for (const uid of TODOS) {
        await assertFails(enviar(uid, c));
        await assertFails(ler(uid, c));
        await assertFails(apagar(uid, c));
      }
    }
  });
});
