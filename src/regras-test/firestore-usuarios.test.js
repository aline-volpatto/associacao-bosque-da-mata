import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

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
      'usuarios/recusado': usuario('morador', 'recusado'),
      'usuarios/morador': usuario('morador', 'aprovado'),
      'usuarios/admin': usuario('administrador', 'aprovado'),
      'usuarios/adminPendente': usuario('administrador', 'pendente'),
      'usuarios/dev': usuario('desenvolvedor', 'aprovado'),
      'usuarios/alvoPendente': usuario('morador', 'pendente'),
      'usuarios/alvoMorador': usuario('morador', 'aprovado'),
      'usuarios/alvoAdmin': usuario('administrador', 'aprovado'),
      'usuarios/alvoDev': usuario('desenvolvedor', 'aprovado'),
      'usuarios/alvoAdminPendente': usuario('administrador', 'pendente'),
      'usuarios/alvoDevPendente': usuario('desenvolvedor', 'pendente'),
      'eventos/aberto': { titulo: 'Evento aberto', visibilidade: 'aberto' },
      'eventos/moradores': { titulo: 'Evento de moradores', visibilidade: 'moradores' },
      'auditoria/a1': { acao: 'aprovou', alvoUid: 'alvoMorador', porUid: 'admin', em: AGORA },
    };
    for (const [caminho, valor] of Object.entries(dados)) {
      await setDoc(doc(db, caminho), valor);
    }
  });
});

const PAPEIS = ['pendente', 'recusado', 'morador', 'admin', 'dev'];

function como(uid) {
  return uid === null
    ? ambiente.unauthenticatedContext().firestore()
    : ambiente.authenticatedContext(uid).firestore();
}

describe('usuarios: criar', () => {
  it('usuário novo cria o próprio cadastro como morador pendente', async () => {
    await assertSucceeds(setDoc(doc(como('novo'), 'usuarios/novo'), cadastroNovo()));
  });

  it('visitante sem login não cria cadastro', async () => {
    await assertFails(setDoc(doc(como(null), 'usuarios/novo'), cadastroNovo()));
  });

  it.each(PAPEIS)('%s não cria o documento de outro uid', async (uid) => {
    await assertFails(setDoc(doc(como(uid), 'usuarios/novo'), cadastroNovo()));
  });

  it.each([
    ['papel administrador', { papel: 'administrador' }],
    ['papel desenvolvedor', { papel: 'desenvolvedor' }],
    ['status aprovado', { status: 'aprovado' }],
    ['status recusado', { status: 'recusado' }],
    ['campo extra (cpf)', { cpf: '12345678909' }],
    ['aceite com texto em vez de data', { aceitePoliticaEm: 'hoje' }],
    ['aceite com data do passado', { aceitePoliticaEm: AGORA }],
    ['telefone inválido', { telefone: 'abc' }],
    ['voluntário que não é booleano', { voluntario: 'sim' }],
    ['nome vazio', { nome: '' }],
    ['origem com caracteres inválidos', { origem: 'Origem Inválida!' }],
  ])('o próprio usuário não cria cadastro com %s', async (_nome, extra) => {
    await assertFails(setDoc(doc(como('novo'), 'usuarios/novo'), cadastroNovo(extra)));
  });

  it('cadastro sem a data do aceite da política é negado', async () => {
    const dados = cadastroNovo();
    delete dados.aceitePoliticaEm;
    await assertFails(setDoc(doc(como('novo'), 'usuarios/novo'), dados));
  });

  it('cadastro sem um campo obrigatório (endereço) é negado', async () => {
    const dados = cadastroNovo();
    delete dados.endereco;
    await assertFails(setDoc(doc(como('novo'), 'usuarios/novo'), dados));
  });
});

describe('usuarios: ler um documento', () => {
  it('visitante sem login não lê', async () => {
    await assertFails(getDoc(doc(como(null), 'usuarios/morador')));
  });

  it.each(PAPEIS)('%s lê o próprio documento', async (uid) => {
    await assertSucceeds(getDoc(doc(como(uid), `usuarios/${uid}`)));
  });

  it.each(['pendente', 'recusado', 'morador'])('%s não lê o documento de outra pessoa', async (uid) => {
    await assertFails(getDoc(doc(como(uid), 'usuarios/alvoMorador')));
  });

  it('administrador pendente não lê o documento de outra pessoa', async () => {
    await assertFails(getDoc(doc(como('adminPendente'), 'usuarios/alvoMorador')));
  });

  it.each(['admin', 'dev'])('%s lê o documento de qualquer pessoa', async (uid) => {
    await assertSucceeds(getDoc(doc(como(uid), 'usuarios/alvoPendente')));
    await assertSucceeds(getDoc(doc(como(uid), 'usuarios/alvoDev')));
  });
});

describe('usuarios: listar', () => {
  it.each([null, 'pendente', 'recusado', 'morador', 'adminPendente'])('%s não lista usuários', async (uid) => {
    await assertFails(getDocs(collection(como(uid), 'usuarios')));
  });

  it.each(['admin', 'dev'])('%s lista usuários', async (uid) => {
    await assertSucceeds(getDocs(collection(como(uid), 'usuarios')));
  });
});

describe('usuarios: atualizar o próprio documento', () => {
  it.each(['pendente', 'morador', 'admin', 'dev'])('%s edita os próprios dados de cadastro', async (uid) => {
    await assertSucceeds(updateDoc(doc(como(uid), `usuarios/${uid}`), { nome: 'Nome Novo', voluntario: true }));
  });

  it('recusado não edita nem os próprios dados', async () => {
    await assertFails(updateDoc(doc(como('recusado'), 'usuarios/recusado'), { nome: 'Nome Novo' }));
  });

  it('dado de cadastro inválido é negado', async () => {
    await assertFails(updateDoc(doc(como('morador'), 'usuarios/morador'), { telefone: '1' }));
  });

  it.each([
    ['pendente', { status: 'aprovado' }],
    ['pendente', { papel: 'administrador' }],
    ['recusado', { status: 'aprovado' }],
    ['morador', { papel: 'administrador' }],
    ['morador', { papel: 'desenvolvedor' }],
    ['morador', { status: 'recusado' }],
    ['admin', { papel: 'desenvolvedor' }],
    ['admin', { status: 'recusado' }],
    ['dev', { papel: 'morador' }],
    ['dev', { status: 'recusado' }],
    ['morador', { origem: 'outra' }],
    ['morador', { aceitePoliticaEm: new Date('2026-12-17T12:00:00Z') }],
    ['morador', { cpf: '12345678909' }],
  ])('%s não altera o próprio %j', async (uid, mudanca) => {
    await assertFails(updateDoc(doc(como(uid), `usuarios/${uid}`), mudanca));
  });
});

describe('usuarios: aprovar e recusar', () => {
  it.each(['admin', 'dev'])('%s aprova morador pendente', async (uid) => {
    await assertSucceeds(updateDoc(doc(como(uid), 'usuarios/alvoPendente'), { status: 'aprovado' }));
  });

  // AB-125: recusar é excluir (testes em firestore-recusa-exclui.test.js); não há mais status 'recusado'.
  it.each(['admin', 'dev'])('%s não grava status recusado (recusar é excluir)', async (uid) => {
    await assertFails(updateDoc(doc(como(uid), 'usuarios/alvoPendente'), { status: 'recusado' }));
  });

  it('desenvolvedor aprova administrador pendente', async () => {
    await assertSucceeds(updateDoc(doc(como('dev'), 'usuarios/alvoAdminPendente'), { status: 'aprovado' }));
  });

  it('administrador não aprova outro administrador', async () => {
    await assertFails(updateDoc(doc(como('admin'), 'usuarios/alvoAdminPendente'), { status: 'aprovado' }));
  });

  it.each(['admin', 'dev'])('%s não aprova um desenvolvedor pendente', async (uid) => {
    await assertFails(updateDoc(doc(como(uid), 'usuarios/alvoDevPendente'), { status: 'aprovado' }));
  });

  it.each([null, 'pendente', 'recusado', 'morador', 'adminPendente'])('%s não aprova ninguém', async (uid) => {
    await assertFails(updateDoc(doc(como(uid), 'usuarios/alvoPendente'), { status: 'aprovado' }));
  });

  it('decisão com status inválido é negada', async () => {
    await assertFails(updateDoc(doc(como('admin'), 'usuarios/alvoPendente'), { status: 'pendente' }));
    await assertFails(updateDoc(doc(como('admin'), 'usuarios/alvoPendente'), { status: 'qualquer' }));
  });

  it('decisão que muda outros campos junto é negada', async () => {
    await assertFails(
      updateDoc(doc(como('admin'), 'usuarios/alvoPendente'), { status: 'aprovado', nome: 'Outro' }),
    );
    await assertFails(
      updateDoc(doc(como('admin'), 'usuarios/alvoPendente'), { status: 'aprovado', papel: 'administrador' }),
    );
  });

  it('administrador não edita dados de cadastro de outra pessoa', async () => {
    await assertFails(updateDoc(doc(como('admin'), 'usuarios/alvoMorador'), { nome: 'Outro' }));
  });
});

describe('usuarios: mudar papel', () => {
  it('desenvolvedor promove morador a administrador', async () => {
    await assertSucceeds(updateDoc(doc(como('dev'), 'usuarios/alvoMorador'), { papel: 'administrador' }));
  });

  it('desenvolvedor rebaixa administrador a morador', async () => {
    await assertSucceeds(updateDoc(doc(como('dev'), 'usuarios/alvoAdmin'), { papel: 'morador' }));
    await assertSucceeds(updateDoc(doc(como('dev'), 'usuarios/alvoMorador'), { papel: 'morador' }));
  });

  it('desenvolvedor não usa um papel inválido', async () => {
    await assertFails(updateDoc(doc(como('dev'), 'usuarios/alvoMorador'), { papel: 'superuser' }));
  });

  it('administrador não muda papel de ninguém', async () => {
    await assertFails(updateDoc(doc(como('admin'), 'usuarios/alvoMorador'), { papel: 'administrador' }));
    await assertFails(updateDoc(doc(como('admin'), 'usuarios/alvoAdmin'), { papel: 'morador' }));
  });

  it.each([null, 'pendente', 'recusado', 'morador', 'adminPendente'])('%s não muda papel de ninguém', async (uid) => {
    await assertFails(updateDoc(doc(como(uid), 'usuarios/alvoMorador'), { papel: 'administrador' }));
  });

  it('o último desenvolvedor não é rebaixado: nem por si nem por outro desenvolvedor', async () => {
    await assertFails(updateDoc(doc(como('dev'), 'usuarios/dev'), { papel: 'administrador' }));
    await assertFails(updateDoc(doc(como('dev'), 'usuarios/alvoDev'), { papel: 'morador' }));
  });
});

describe('usuarios: apagar', () => {
  it('visitante sem login não apaga', async () => {
    await assertFails(deleteDoc(doc(como(null), 'usuarios/alvoMorador')));
  });

  it.each(['pendente', 'morador', 'admin'])('%s apaga a própria conta', async (uid) => {
    await assertSucceeds(deleteDoc(doc(como(uid), `usuarios/${uid}`)));
  });

  it('desenvolvedor não apaga a própria conta (último desenvolvedor)', async () => {
    await assertFails(deleteDoc(doc(como('dev'), 'usuarios/dev')));
  });

  it.each(['pendente', 'recusado', 'morador', 'adminPendente'])('%s não apaga outra pessoa', async (uid) => {
    await assertFails(deleteDoc(doc(como(uid), 'usuarios/alvoMorador')));
  });

  it.each(['admin', 'dev'])('%s apaga morador', async (uid) => {
    await assertSucceeds(deleteDoc(doc(como(uid), 'usuarios/alvoMorador')));
  });

  it('desenvolvedor apaga administrador; administrador não', async () => {
    await assertFails(deleteDoc(doc(como('admin'), 'usuarios/alvoAdmin')));
    await assertSucceeds(deleteDoc(doc(como('dev'), 'usuarios/alvoAdmin')));
  });

  it.each(['admin', 'dev'])('%s não apaga um desenvolvedor', async (uid) => {
    await assertFails(deleteDoc(doc(como(uid), 'usuarios/alvoDev')));
  });
});

describe('eventos: leitura por visibilidade', () => {
  it.each([null, 'pendente', 'recusado', 'morador', 'admin', 'dev'])('%s lê evento aberto', async (uid) => {
    await assertSucceeds(getDoc(doc(como(uid), 'eventos/aberto')));
  });

  it.each([null, 'pendente', 'recusado', 'adminPendente'])('%s não lê evento só de moradores', async (uid) => {
    await assertFails(getDoc(doc(como(uid), 'eventos/moradores')));
  });

  it.each(['morador', 'admin', 'dev'])('%s lê evento só de moradores', async (uid) => {
    await assertSucceeds(getDoc(doc(como(uid), 'eventos/moradores')));
  });

  it.each([null, 'pendente', 'recusado'])('%s lista só eventos abertos', async (uid) => {
    const eventos = collection(como(uid), 'eventos');
    await assertSucceeds(getDocs(query(eventos, where('visibilidade', '==', 'aberto'))));
    await assertFails(getDocs(query(eventos, where('visibilidade', '==', 'moradores'))));
    await assertFails(getDocs(eventos));
  });

  it('morador lista eventos de moradores, mas não a coleção sem filtro', async () => {
    const eventos = collection(como('morador'), 'eventos');
    await assertSucceeds(getDocs(query(eventos, where('visibilidade', '==', 'moradores'))));
    await assertFails(getDocs(eventos));
  });

  it.each(['admin', 'dev'])('%s lista todos os eventos', async (uid) => {
    await assertSucceeds(getDocs(collection(como(uid), 'eventos')));
  });
});

describe('eventos: escrita', () => {
  const novo = { titulo: 'Reunião', visibilidade: 'moradores' };

  it.each(['admin', 'dev'])('%s cria, altera e apaga evento', async (uid) => {
    await assertSucceeds(setDoc(doc(como(uid), 'eventos/novo'), novo));
    await assertSucceeds(updateDoc(doc(como(uid), 'eventos/aberto'), { visibilidade: 'moradores' }));
    await assertSucceeds(deleteDoc(doc(como(uid), 'eventos/moradores')));
  });

  it.each([null, 'pendente', 'recusado', 'morador', 'adminPendente'])('%s não cria, altera nem apaga evento', async (uid) => {
    await assertFails(setDoc(doc(como(uid), 'eventos/novo'), novo));
    await assertFails(updateDoc(doc(como(uid), 'eventos/aberto'), { titulo: 'Outro' }));
    await assertFails(deleteDoc(doc(como(uid), 'eventos/aberto')));
  });

  it('evento com visibilidade inválida ou sem título é negado', async () => {
    await assertFails(setDoc(doc(como('admin'), 'eventos/novo'), { titulo: 'X', visibilidade: 'todos' }));
    await assertFails(setDoc(doc(como('admin'), 'eventos/novo'), { visibilidade: 'aberto' }));
  });
});

describe('auditoria: só inclusão', () => {
  const registro = (por) => ({ acao: 'aprovou', alvoUid: 'alvoPendente', porUid: por, em: serverTimestamp() });

  it.each(['admin', 'dev'])('%s inclui registro de auditoria', async (uid) => {
    await assertSucceeds(setDoc(doc(como(uid), 'auditoria/novo'), registro(uid)));
  });

  it.each([null, 'pendente', 'recusado', 'morador', 'adminPendente'])('%s não inclui registro', async (uid) => {
    await assertFails(setDoc(doc(como(uid), 'auditoria/novo'), registro(uid)));
  });

  it('registro em nome de outra pessoa, com campo extra ou ação inválida é negado', async () => {
    await assertFails(setDoc(doc(como('admin'), 'auditoria/novo'), registro('dev')));
    await assertFails(setDoc(doc(como('admin'), 'auditoria/novo'), { ...registro('admin'), extra: 1 }));
    await assertFails(setDoc(doc(como('admin'), 'auditoria/novo'), { ...registro('admin'), acao: 'apagou-tudo' }));
  });

  it.each(['admin', 'dev'])('%s lê e lista a auditoria', async (uid) => {
    await assertSucceeds(getDoc(doc(como(uid), 'auditoria/a1')));
    await assertSucceeds(getDocs(collection(como(uid), 'auditoria')));
  });

  it.each([null, 'pendente', 'recusado', 'morador'])('%s não lê nem lista a auditoria', async (uid) => {
    await assertFails(getDoc(doc(como(uid), 'auditoria/a1')));
    await assertFails(getDocs(collection(como(uid), 'auditoria')));
  });

  it.each(['admin', 'dev'])('%s não altera nem apaga registro (nem o que acabou de criar)', async (uid) => {
    await assertFails(updateDoc(doc(como(uid), 'auditoria/a1'), { acao: 'recusou' }));
    await assertFails(deleteDoc(doc(como(uid), 'auditoria/a1')));
    await assertSucceeds(setDoc(doc(como(uid), 'auditoria/b1'), registro(uid)));
    await assertFails(deleteDoc(doc(como(uid), 'auditoria/b1')));
  });
});

describe('tudo o que não foi descrito continua negado', () => {
  it.each([null, 'pendente', 'morador', 'admin', 'dev'])('%s não lê nem escreve em outra coleção', async (uid) => {
    await assertFails(getDoc(doc(como(uid), 'mural/aviso')));
    await assertFails(setDoc(doc(como(uid), 'mural/aviso'), { texto: 'oi' }));
    await assertFails(getDocs(collection(como(uid), 'ocorrencias')));
  });
});
