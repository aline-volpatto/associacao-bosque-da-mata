import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, setDoc, updateDoc } from 'firebase/firestore';

// AB-116: desenvolvedores só são criados por script (Admin SDK). Nenhuma operação do cliente
// cria ou promove um desenvolvedor, nem um desenvolvedor a outro.
// Projeto fictício (prefixo demo-): nada aqui toca um projeto real.
const PROJECT_ID = 'demo-bosque';

let ambiente;

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

afterAll(async () => {
  await ambiente?.cleanup();
});

const AGORA = new Date('2026-12-18T12:00:00Z');

function usuario(papel, status) {
  return {
    nome: 'Pessoa de Teste',
    email: 'teste@exemplo.com',
    telefone: '47999990000',
    endereco: 'Rua dos Ipês, 10',
    voluntario: false,
    origem: 'direto',
    papel,
    status,
    aceitePoliticaEm: AGORA,
    criadoEm: AGORA,
    comprovante: true,
  };
}

beforeEach(async () => {
  await ambiente.clearFirestore();
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    const db = contexto.firestore();
    const dados = {
      'usuarios/morador': usuario('morador', 'aprovado'),
      'usuarios/admin': usuario('administrador', 'aprovado'),
      'usuarios/dev': usuario('desenvolvedor', 'aprovado'),
      'usuarios/alvoPendente': usuario('morador', 'pendente'),
      'usuarios/alvoMorador': usuario('morador', 'aprovado'),
      'usuarios/alvoAdmin': usuario('administrador', 'aprovado'),
      'usuarios/alvoDev': usuario('desenvolvedor', 'aprovado'),
    };
    for (const [caminho, dado] of Object.entries(dados)) {
      await setDoc(doc(db, caminho), dado);
    }
  });
});

function como(uid) {
  return ambiente.authenticatedContext(uid).firestore();
}

describe('desenvolvedor: nenhuma operação do cliente cria ou promove', () => {
  it.each(['morador', 'admin', 'dev', 'alvoPendente'])(
    '%s não promove um morador a desenvolvedor',
    async (uid) => {
      await assertFails(updateDoc(doc(como(uid), 'usuarios/alvoMorador'), { papel: 'desenvolvedor' }));
    },
  );

  it.each(['morador', 'admin', 'dev'])('%s não promove um administrador a desenvolvedor', async (uid) => {
    await assertFails(updateDoc(doc(como(uid), 'usuarios/alvoAdmin'), { papel: 'desenvolvedor' }));
  });

  it('desenvolvedor não mexe no papel de outro desenvolvedor', async () => {
    await assertFails(updateDoc(doc(como('dev'), 'usuarios/alvoDev'), { papel: 'desenvolvedor' }));
    await assertFails(updateDoc(doc(como('dev'), 'usuarios/alvoDev'), { papel: 'administrador' }));
  });

  it('ninguém promove a si mesmo a desenvolvedor', async () => {
    await assertFails(updateDoc(doc(como('morador'), 'usuarios/morador'), { papel: 'desenvolvedor' }));
    await assertFails(updateDoc(doc(como('admin'), 'usuarios/admin'), { papel: 'desenvolvedor' }));
  });

  it('promover a desenvolvedor junto com a aprovação também é negado', async () => {
    await assertFails(
      updateDoc(doc(como('dev'), 'usuarios/alvoPendente'), { status: 'aprovado', papel: 'desenvolvedor' }),
    );
  });

  // Obs.: o desenvolvedor regravar o próprio documento idêntico não muda nada (escrita sem efeito,
  // permitida e inofensiva), por isso não entra aqui; o que importa é nenhum papel novo surgir.
  it.each(['novo', 'admin'])('%s não vira desenvolvedor ao gravar o próprio documento', async (uid) => {
    await assertFails(setDoc(doc(como(uid), `usuarios/${uid}`), usuario('desenvolvedor', 'aprovado')));
  });

  it.each(['novo', 'dev', 'admin'])('%s não cria o documento de um desenvolvedor novo', async (uid) => {
    await assertFails(setDoc(doc(como(uid), 'usuarios/outro'), usuario('desenvolvedor', 'aprovado')));
  });

  it('desenvolvedor não apaga um desenvolvedor para recriá-lo', async () => {
    await assertFails(deleteDoc(doc(como('dev'), 'usuarios/alvoDev')));
  });
});

describe('desenvolvedor: a mudança de papel pelo painel vale só entre morador e administrador', () => {
  it('desenvolvedor promove morador a administrador', async () => {
    await assertSucceeds(updateDoc(doc(como('dev'), 'usuarios/alvoMorador'), { papel: 'administrador' }));
  });

  it('desenvolvedor rebaixa administrador a morador', async () => {
    await assertSucceeds(updateDoc(doc(como('dev'), 'usuarios/alvoAdmin'), { papel: 'morador' }));
  });

  it('desenvolvedor ainda aprova um morador pendente sem mexer no papel', async () => {
    await assertSucceeds(updateDoc(doc(como('dev'), 'usuarios/alvoPendente'), { status: 'aprovado' }));
  });
});
