import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

// AB-125 (decisões de 18/12/2026): recusar é excluir os dados, com auditoria sem dado pessoal;
// o comprovante é obrigatório no cadastro e na aprovação. Substitui os testes da AB-114
// (recusado não se apaga). Toda negação aqui tenta uma mudança real: o documento alvo existe e
// o valor gravado é diferente do atual (escrita sem efeito não prova nada).
// Precisam do emulador (Java 21): rodam só no CI. Projeto fictício (demo-).
let ambiente;

beforeAll(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: 'demo-bosque-recusa',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

afterAll(async () => {
  await ambiente?.cleanup();
});

const AGORA = new Date('2026-12-18T12:00:00Z');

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
    comprovante: true,
    ...extra,
  };
}

function cadastroNovo(extra = {}) {
  return usuario('morador', 'pendente', {
    aceitePoliticaEm: serverTimestamp(),
    criadoEm: serverTimestamp(),
    ...extra,
  });
}

beforeEach(async () => {
  await ambiente.clearFirestore();
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    const db = contexto.firestore();
    const dados = {
      'usuarios/pendente': usuario('morador', 'pendente'),
      'usuarios/outroPendente': usuario('morador', 'pendente'),
      'usuarios/semComprovante': usuario('morador', 'pendente', { comprovante: undefined }),
      'usuarios/comprovanteFalso': usuario('morador', 'pendente', { comprovante: false }),
      'usuarios/adminPendente': usuario('administrador', 'pendente'),
      'usuarios/recusadoLegado': usuario('morador', 'recusado'),
      'usuarios/morador': usuario('morador', 'aprovado'),
      'usuarios/alvoAdmin': usuario('administrador', 'aprovado'),
      'usuarios/admin': usuario('administrador', 'aprovado'),
      'usuarios/dev': usuario('desenvolvedor', 'aprovado'),
    };
    for (const [caminho, valor] of Object.entries(dados)) {
      const limpo = Object.fromEntries(Object.entries(valor).filter(([, v]) => v !== undefined));
      await setDoc(doc(db, caminho), limpo);
    }
  });
});

function como(uid) {
  return ambiente.authenticatedContext(uid).firestore();
}

// Lê sem regras, para provar o efeito real (o documento sumiu ou continua lá).
async function existe(caminho) {
  let achou;
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    achou = (await getDoc(doc(contexto.firestore(), caminho))).exists();
  });
  return achou;
}

async function statusDe(caminho) {
  let status;
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    status = (await getDoc(doc(contexto.firestore(), caminho))).data()?.status;
  });
  return status;
}

function exigir(condicao, mensagem) {
  if (!condicao) throw new Error(mensagem);
}

describe('cadastro: o comprovante é obrigatório na criação', () => {
  it('cadastro com comprovante declarado é aceito', async () => {
    await assertSucceeds(setDoc(doc(como('novo'), 'usuarios/novo'), cadastroNovo()));
    exigir(await existe('usuarios/novo'), 'o cadastro deveria ter sido gravado');
  });

  it('cadastro sem o campo comprovante é negado e nada é gravado', async () => {
    const dados = cadastroNovo();
    delete dados.comprovante;
    await assertFails(setDoc(doc(como('novo'), 'usuarios/novo'), dados));
    exigir(!(await existe('usuarios/novo')), 'nada deveria ter sido gravado');
  });

  it.each([
    ['false', false],
    ['texto', 'sim'],
    ['número', 1],
    ['nulo', null],
  ])('cadastro com comprovante %s é negado', async (_nome, valor) => {
    await assertFails(setDoc(doc(como('novo'), 'usuarios/novo'), cadastroNovo({ comprovante: valor })));
    exigir(!(await existe('usuarios/novo')), 'nada deveria ter sido gravado');
  });
});

describe('cadastro: o comprovante declarado não é alterado por ninguém do cliente', () => {
  it('o próprio pendente não desliga o comprovante', async () => {
    await assertFails(updateDoc(doc(como('pendente'), 'usuarios/pendente'), { comprovante: false }));
  });

  it('quem não declarou não se declara depois (nem o próprio usuário, nem administrador)', async () => {
    await assertFails(updateDoc(doc(como('semComprovante'), 'usuarios/semComprovante'), { comprovante: true }));
    await assertFails(updateDoc(doc(como('admin'), 'usuarios/semComprovante'), { comprovante: true }));
    await assertFails(updateDoc(doc(como('comprovanteFalso'), 'usuarios/comprovanteFalso'), { comprovante: true }));
  });
});

describe('aprovação: negada sem comprovante declarado', () => {
  it.each(['admin', 'dev'])('%s aprova o pendente que declarou o comprovante', async (uid) => {
    await assertSucceeds(updateDoc(doc(como(uid), 'usuarios/pendente'), { status: 'aprovado' }));
    exigir((await statusDe('usuarios/pendente')) === 'aprovado', 'o status deveria ter mudado');
  });

  it.each(['semComprovante', 'comprovanteFalso'])('%s não é aprovado por administrador nem por desenvolvedor', async (alvo) => {
    await assertFails(updateDoc(doc(como('admin'), `usuarios/${alvo}`), { status: 'aprovado' }));
    await assertFails(updateDoc(doc(como('dev'), `usuarios/${alvo}`), { status: 'aprovado' }));
    exigir((await statusDe(`usuarios/${alvo}`)) === 'pendente', 'o status não deveria ter mudado');
  });

  it('desenvolvedor aprova administrador pendente com comprovante declarado', async () => {
    await assertSucceeds(updateDoc(doc(como('dev'), 'usuarios/adminPendente'), { status: 'aprovado' }));
  });
});

describe('recusa: é a exclusão do documento', () => {
  it.each(['admin', 'dev'])('%s recusa apagando o pendente, e o documento some', async (uid) => {
    await assertSucceeds(deleteDoc(doc(como(uid), 'usuarios/pendente')));
    exigir(!(await existe('usuarios/pendente')), 'o documento deveria ter sido apagado');
  });

  it.each(['admin', 'dev'])('%s não grava status recusado (nada pessoal fica com o rótulo)', async (uid) => {
    await assertFails(updateDoc(doc(como(uid), 'usuarios/pendente'), { status: 'recusado' }));
    exigir((await statusDe('usuarios/pendente')) === 'pendente', 'o status não deveria ter mudado');
  });

  it('o morador comum e o outro pendente não recusam ninguém', async () => {
    await assertFails(deleteDoc(doc(como('morador'), 'usuarios/pendente')));
    await assertFails(deleteDoc(doc(como('outroPendente'), 'usuarios/pendente')));
    exigir(await existe('usuarios/pendente'), 'o documento deveria continuar lá');
  });

  it('administrador não apaga administrador; desenvolvedor apaga', async () => {
    await assertFails(deleteDoc(doc(como('admin'), 'usuarios/alvoAdmin')));
    exigir(await existe('usuarios/alvoAdmin'), 'o documento deveria continuar lá');
    await assertSucceeds(deleteDoc(doc(como('dev'), 'usuarios/alvoAdmin')));
  });

  it('o documento de desenvolvedor nunca cai por regra', async () => {
    await assertFails(deleteDoc(doc(como('dev'), 'usuarios/dev')));
    await assertFails(deleteDoc(doc(como('admin'), 'usuarios/dev')));
    exigir(await existe('usuarios/dev'), 'o documento deveria continuar lá');
  });

  it('depois de recusado (apagado), o mesmo uid pode se cadastrar de novo (risco aceito pela responsável)', async () => {
    await assertSucceeds(deleteDoc(doc(como('admin'), 'usuarios/pendente')));
    await assertSucceeds(setDoc(doc(como('pendente'), 'usuarios/pendente'), cadastroNovo()));
  });

  it('documento recusado antigo não é reativado nem editado por atualização', async () => {
    // setDoc sobre um documento que existe é uma atualização: a regra de update nega.
    await assertFails(setDoc(doc(como('recusadoLegado'), 'usuarios/recusadoLegado'), cadastroNovo()));
    await assertFails(updateDoc(doc(como('recusadoLegado'), 'usuarios/recusadoLegado'), { status: 'pendente' }));
    await assertFails(updateDoc(doc(como('recusadoLegado'), 'usuarios/recusadoLegado'), { status: 'aprovado' }));
    await assertFails(updateDoc(doc(como('recusadoLegado'), 'usuarios/recusadoLegado'), { nome: 'Outro Nome' }));
    exigir((await statusDe('usuarios/recusadoLegado')) === 'recusado', 'o status não deveria ter mudado');
  });

  it('documento recusado antigo: o dono pode apagá-lo e recriar como pendente (a regra da AB-114 saiu)', async () => {
    await assertSucceeds(deleteDoc(doc(como('recusadoLegado'), 'usuarios/recusadoLegado')));
    exigir(!(await existe('usuarios/recusadoLegado')), 'o documento deveria ter sido apagado');
    await assertSucceeds(setDoc(doc(como('recusadoLegado'), 'usuarios/recusadoLegado'), cadastroNovo()));
    exigir((await statusDe('usuarios/recusadoLegado')) === 'pendente', 'deveria ter voltado como pendente');
  });
});

describe('auditoria da recusa: quem e quando, sem dados pessoais do recusado', () => {
  const recusa = (por, extra = {}) => ({ acao: 'recusou', porUid: por, em: serverTimestamp(), ...extra });

  it.each(['admin', 'dev'])('%s registra a recusa sem o uid do recusado', async (uid) => {
    await assertSucceeds(setDoc(doc(como(uid), 'auditoria/r1'), recusa(uid)));
    exigir(await existe('auditoria/r1'), 'o registro deveria existir');
  });

  it.each([
    ['uid do recusado', { alvoUid: 'pendente' }],
    ['nome', { nome: 'Pessoa de Teste' }],
    ['e-mail', { email: 'teste@exemplo.com' }],
  ])('a recusa com %s no registro é negada', async (_nome, extra) => {
    await assertFails(setDoc(doc(como('admin'), 'auditoria/r2'), recusa('admin', extra)));
    exigir(!(await existe('auditoria/r2')), 'nada deveria ter sido gravado');
  });

  it('a recusa em nome de outra pessoa é negada', async () => {
    await assertFails(setDoc(doc(como('admin'), 'auditoria/r3'), recusa('dev')));
  });

  it('quem não é administrador não registra recusa', async () => {
    await assertFails(setDoc(doc(como('morador'), 'auditoria/r4'), recusa('morador')));
    await assertFails(setDoc(doc(como('pendente'), 'auditoria/r5'), recusa('pendente')));
  });

  it('as outras ações seguem exigindo o alvo (com alvo passa, sem alvo é negado)', async () => {
    const aprovou = { acao: 'aprovou', porUid: 'admin', em: serverTimestamp() };
    await assertFails(setDoc(doc(como('admin'), 'auditoria/a1'), aprovou));
    await assertSucceeds(setDoc(doc(como('admin'), 'auditoria/a2'), { ...aprovou, alvoUid: 'pendente' }));
  });

  it('o registro de recusa não se altera nem se apaga', async () => {
    await assertSucceeds(setDoc(doc(como('admin'), 'auditoria/r6'), recusa('admin')));
    await assertFails(updateDoc(doc(como('admin'), 'auditoria/r6'), { acao: 'aprovou' }));
    await assertFails(deleteDoc(doc(como('admin'), 'auditoria/r6')));
    exigir(await existe('auditoria/r6'), 'o registro deveria continuar lá');
  });
});
