import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

// AB-114: a recusa vale. O recusado não apaga o próprio documento nem volta como pendente.
// Projeto fictício (prefixo demo-): nada aqui toca um projeto real.
let ambiente;

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: 'demo-bosque-recusado',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

afterAll(async () => {
  await ambiente?.cleanup();
});

const AGORA = new Date('2026-12-16T12:00:00Z');

function usuario(papel, status, extra = {}) {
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
    ...extra,
  };
}

function cadastroNovo() {
  return usuario('morador', 'pendente', {
    aceitePoliticaEm: serverTimestamp(),
    criadoEm: serverTimestamp(),
  });
}

beforeEach(async () => {
  await ambiente.clearFirestore();
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    const db = contexto.firestore();
    const dados = {
      'usuarios/recusado': usuario('morador', 'recusado'),
      'usuarios/adminRecusado': usuario('administrador', 'recusado'),
      'usuarios/pendente': usuario('morador', 'pendente'),
      'usuarios/morador': usuario('morador', 'aprovado'),
      'usuarios/admin': usuario('administrador', 'aprovado'),
      'usuarios/dev': usuario('desenvolvedor', 'aprovado'),
    };
    for (const [caminho, valor] of Object.entries(dados)) {
      await setDoc(doc(db, caminho), valor);
    }
  });
});

function como(uid) {
  return ambiente.authenticatedContext(uid).firestore();
}

describe('recusado: a recusa fica valendo', () => {
  it('morador recusado não apaga o próprio documento', async () => {
    await assertFails(deleteDoc(doc(como('recusado'), 'usuarios/recusado')));
  });

  it('administrador recusado não apaga o próprio documento', async () => {
    await assertFails(deleteDoc(doc(como('adminRecusado'), 'usuarios/adminRecusado')));
  });

  it('o documento do recusado segue existindo com status recusado depois da tentativa', async () => {
    await assertFails(deleteDoc(doc(como('recusado'), 'usuarios/recusado')));
    const lido = await assertSucceeds(getDoc(doc(como('recusado'), 'usuarios/recusado')));
    if (!lido.exists() || lido.data().status !== 'recusado') {
      throw new Error('a recusa deveria continuar registrada');
    }
  });

  it('recusado não recria o documento como pendente', async () => {
    await assertFails(setDoc(doc(como('recusado'), 'usuarios/recusado'), cadastroNovo()));
  });

  it('recusado não se muda para pendente nem para aprovado', async () => {
    await assertFails(updateDoc(doc(como('recusado'), 'usuarios/recusado'), { status: 'pendente' }));
    await assertFails(updateDoc(doc(como('recusado'), 'usuarios/recusado'), { status: 'aprovado' }));
  });

  it('apagar e recadastrar não é um caminho: a exclusão negada impede a recriação', async () => {
    await assertFails(deleteDoc(doc(como('recusado'), 'usuarios/recusado')));
    await assertFails(setDoc(doc(como('recusado'), 'usuarios/recusado'), cadastroNovo()));
  });
});

describe('recusado: só administrador ou desenvolvedor remove a recusa', () => {
  it.each(['admin', 'dev'])('%s apaga o morador recusado', async (uid) => {
    await assertSucceeds(deleteDoc(doc(como(uid), 'usuarios/recusado')));
  });

  it('desenvolvedor apaga o administrador recusado; administrador não', async () => {
    await assertFails(deleteDoc(doc(como('admin'), 'usuarios/adminRecusado')));
    await assertSucceeds(deleteDoc(doc(como('dev'), 'usuarios/adminRecusado')));
  });

  it('depois que o administrador remove a recusa, o uid pode se cadastrar de novo como pendente', async () => {
    await assertSucceeds(deleteDoc(doc(como('admin'), 'usuarios/recusado')));
    await assertSucceeds(setDoc(doc(como('recusado'), 'usuarios/recusado'), cadastroNovo()));
  });
});

describe('recusado: pendente e aprovado continuam apagando a própria conta', () => {
  it.each(['pendente', 'morador', 'admin'])('%s apaga a própria conta', async (uid) => {
    await assertSucceeds(deleteDoc(doc(como(uid), `usuarios/${uid}`)));
  });
});
