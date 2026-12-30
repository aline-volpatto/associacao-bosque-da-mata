// Inicialização preguiçosa do Firebase, só no navegador (AB-071).
// O SDK é carregado com import() dinâmico, apenas quando um serviço pede: ele não entra
// no pacote inicial e nunca é carregado na pré-renderização. Cada módulo (auth, firestore,
// storage) também é importado só quando é usado.
import { lerConfigFirebase } from '../config/firebase.js';

let appEmCache = null;

const estaNoNavegador = () => typeof window !== 'undefined';

/** Verdadeiro quando há configuração do Firebase e o código roda no navegador. */
export function firebaseDisponivel() {
  return estaNoNavegador() && lerConfigFirebase().configurado;
}

/** Inicializa (uma única vez) e devolve o app do Firebase. Falha se não estiver disponível. */
export function getFirebaseApp() {
  if (!estaNoNavegador()) {
    return Promise.reject(new Error('O Firebase só pode ser iniciado no navegador.'));
  }
  const resultado = lerConfigFirebase();
  if (!resultado.configurado) {
    return Promise.reject(
      new Error(`Firebase não configurado. Variáveis ausentes: ${resultado.faltando.join(', ')}.`),
    );
  }
  appEmCache ??= import('firebase/app')
    .then(({ initializeApp }) => initializeApp(resultado.config))
    .catch((erro) => {
      appEmCache = null;
      throw erro;
    });
  return appEmCache;
}

/** Autenticação do Firebase (carrega `firebase/auth` só agora). */
export async function getFirebaseAuth() {
  const [app, { getAuth }] = await Promise.all([getFirebaseApp(), import('firebase/auth')]);
  return getAuth(app);
}

/** Firestore (carrega `firebase/firestore` só agora). */
export async function getFirebaseFirestore() {
  const [app, { getFirestore }] = await Promise.all([getFirebaseApp(), import('firebase/firestore')]);
  return getFirestore(app);
}

/** Cloud Storage (carrega `firebase/storage` só agora). */
export async function getFirebaseStorage() {
  const [app, { getStorage }] = await Promise.all([getFirebaseApp(), import('firebase/storage')]);
  return getStorage(app);
}

/** Só para testes: esquece o app em cache. */
export function reiniciarFirebaseParaTestes() {
  appEmCache = null;
}
