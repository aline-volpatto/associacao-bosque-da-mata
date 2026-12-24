import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

// AB-128: um documento legado com status 'recusado' não pode ser apagado pelo dono e recriado
// como pendente. Decisão da responsável: quem é recusado não tem conta e os dados são excluídos
// pelo administrador; o cliente nunca grava 'recusado' (o documento é semeado sem regras).
// Precisam do emulador (Java 21): rodam só no CI. Projeto fictício (demo-).
let ambiente;

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: 'demo-bosque-recusado-legado',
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

function cadastroNovo() {
  return {
    ...usuario('morador', 'pendente'),
    aceitePoliticaEm: serverTimestamp(),
    criadoEm: serverTimestamp(),
  };
}

beforeEach(async () => {
  await ambiente.clearFirestore();
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    const db = contexto.firestore();
    const dados = {
      'usuarios/recusadoLegado': usuario('morador', 'recusado'),
      'usuarios/recusadoLegado2': usuario('morador', 'recusado'),
      'usuarios/pendente': usuario('morador', 'pendente'),
      'usuarios/aprovado': usuario('morador', 'aprovado'),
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

// Lê sem regras, para provar o efeito real.
async function lerSemRegras(caminho) {
  let snap;
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    snap = await getDoc(doc(contexto.firestore(), caminho));
  });
  return snap;
}

function exigir(condicao, mensagem) {
  if (!condicao) throw new Error(mensagem);
}

describe('documento legado recusado: o dono não o apaga', () => {
  it('o dono não apaga o próprio documento recusado e o documento continua lá', async () => {
    await assertFails(deleteDoc(doc(como('recusadoLegado'), 'usuarios/recusadoLegado')));
    const snap = await lerSemRegras('usuarios/recusadoLegado');
    exigir(snap.exists(), 'o documento recusado deveria continuar lá');
    exigir(snap.data().status === 'recusado', 'o status deveria continuar recusado');
  });

  it('sem apagar, o dono não recria o cadastro como pendente', async () => {
    await assertFails(setDoc(doc(como('recusadoLegado'), 'usuarios/recusadoLegado'), cadastroNovo()));
    exigir(
      (await lerSemRegras('usuarios/recusadoLegado')).data().status === 'recusado',
      'o status não deveria ter mudado',
    );
  });

  it('outro morador também não apaga o documento recusado', async () => {
    await assertFails(deleteDoc(doc(como('aprovado'), 'usuarios/recusadoLegado')));
    exigir((await lerSemRegras('usuarios/recusadoLegado')).exists(), 'o documento deveria continuar lá');
  });
});

describe('controles positivos: o que continua permitido', () => {
  it('o administrador apaga o documento legado recusado (é assim que se limpa)', async () => {
    await assertSucceeds(deleteDoc(doc(como('admin'), 'usuarios/recusadoLegado')));
    exigir(!(await lerSemRegras('usuarios/recusadoLegado')).exists(), 'o documento deveria ter sido apagado');
  });

  it('o desenvolvedor apaga o documento legado recusado', async () => {
    await assertSucceeds(deleteDoc(doc(como('dev'), 'usuarios/recusadoLegado2')));
    exigir(!(await lerSemRegras('usuarios/recusadoLegado2')).exists(), 'o documento deveria ter sido apagado');
  });

  it('o administrador recusa um pendente apagando-o', async () => {
    await assertSucceeds(deleteDoc(doc(como('admin'), 'usuarios/pendente')));
    exigir(!(await lerSemRegras('usuarios/pendente')).exists(), 'o pendente deveria ter sido apagado');
  });

  it('o dono apaga o próprio documento pendente', async () => {
    await assertSucceeds(deleteDoc(doc(como('pendente'), 'usuarios/pendente')));
    exigir(!(await lerSemRegras('usuarios/pendente')).exists(), 'o pendente deveria ter sido apagado');
  });

  it('o dono apaga o próprio documento aprovado', async () => {
    await assertSucceeds(deleteDoc(doc(como('aprovado'), 'usuarios/aprovado')));
    exigir(!(await lerSemRegras('usuarios/aprovado')).exists(), 'o aprovado deveria ter sido apagado');
  });
});
