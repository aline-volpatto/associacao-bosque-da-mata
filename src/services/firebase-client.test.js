import {
  firebaseDisponivel,
  getFirebaseApp,
  getFirebaseAuth,
  getFirebaseFirestore,
  getFirebaseStorage,
  reiniciarFirebaseParaTestes,
} from './firebase-client.js';
import { escolherImplementacao, fonteDeDados, FONTE_ESTATICA, FONTE_FIREBASE } from './backend.js';

// SDK simulado: nenhuma chamada de rede e nenhum módulo real é carregado.
const initializeApp = vi.fn(() => ({ nome: 'app-simulado' }));
const getAuth = vi.fn(() => 'auth-simulado');
const getFirestore = vi.fn(() => 'firestore-simulado');
const getStorage = vi.fn(() => 'storage-simulado');
vi.mock('firebase/app', () => ({ initializeApp: (...args) => initializeApp(...args) }));
vi.mock('firebase/auth', () => ({ getAuth: (...args) => getAuth(...args) }));
vi.mock('firebase/firestore', () => ({ getFirestore: (...args) => getFirestore(...args) }));
vi.mock('firebase/storage', () => ({ getStorage: (...args) => getStorage(...args) }));

const VARIAVEIS = {
  VITE_FIREBASE_API_KEY: 'k',
  VITE_FIREBASE_AUTH_DOMAIN: 'd',
  VITE_FIREBASE_PROJECT_ID: 'p',
  VITE_FIREBASE_STORAGE_BUCKET: 'b',
  VITE_FIREBASE_APP_ID: 'a',
  VITE_FIREBASE_MESSAGING_SENDER_ID: 'm',
};

const configurar = () => {
  for (const [nome, valor] of Object.entries(VARIAVEIS)) vi.stubEnv(nome, valor);
};

beforeEach(() => {
  reiniciarFirebaseParaTestes();
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('sem configuração', () => {
  it('não está disponível, usa a fonte estática e não carrega o SDK', async () => {
    expect(firebaseDisponivel()).toBe(false);
    expect(fonteDeDados()).toBe(FONTE_ESTATICA);
    await expect(getFirebaseApp()).rejects.toThrow(/não configurado/);
    expect(initializeApp).not.toHaveBeenCalled();
  });

  it('escolherImplementacao devolve a estática', () => {
    const estatica = () => 'estatica';
    expect(escolherImplementacao({ estatica, firebase: () => 'firebase' })).toBe(estatica);
  });
});

describe('com configuração', () => {
  beforeEach(configurar);

  it('inicializa o app uma única vez, de forma preguiçosa', async () => {
    expect(initializeApp).not.toHaveBeenCalled();
    const [a, b] = await Promise.all([getFirebaseApp(), getFirebaseApp()]);
    expect(a).toBe(b);
    expect(initializeApp).toHaveBeenCalledTimes(1);
    expect(initializeApp).toHaveBeenCalledWith(expect.objectContaining({ projectId: 'p', apiKey: 'k' }));
  });

  it('cria auth, firestore e storage a partir do mesmo app', async () => {
    expect(await getFirebaseAuth()).toBe('auth-simulado');
    expect(await getFirebaseFirestore()).toBe('firestore-simulado');
    expect(await getFirebaseStorage()).toBe('storage-simulado');
    expect(initializeApp).toHaveBeenCalledTimes(1);
    expect(getAuth).toHaveBeenCalledWith({ nome: 'app-simulado' });
  });

  it('fica disponível e escolhe a implementação Firebase quando existe', () => {
    expect(firebaseDisponivel()).toBe(true);
    expect(fonteDeDados()).toBe(FONTE_FIREBASE);
    const firebase = () => 'firebase';
    expect(escolherImplementacao({ estatica: () => 'estatica', firebase })).toBe(firebase);
  });

  it('cai na estática quando o serviço ainda não tem implementação Firebase', () => {
    const estatica = () => 'estatica';
    expect(escolherImplementacao({ estatica })).toBe(estatica);
  });

  it('recusa iniciar fora do navegador (pré-renderização) e não carrega o SDK', async () => {
    vi.stubGlobal('window', undefined);
    expect(firebaseDisponivel()).toBe(false);
    expect(fonteDeDados()).toBe(FONTE_ESTATICA);
    await expect(getFirebaseApp()).rejects.toThrow(/navegador/);
    expect(initializeApp).not.toHaveBeenCalled();
  });
});
