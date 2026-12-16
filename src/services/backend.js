// Ponto de troca da fonte de dados (AB-071): arquivos estáticos de src/data/ ou Firebase.
// Os serviços de src/services/ mantêm a mesma interface; quem decide a fonte é este módulo,
// nunca os componentes. Hoje nenhum serviço tem implementação Firebase: cada funcionalidade
// da Entrega 2 acrescenta a sua.
import { firebaseDisponivel } from './firebase-client.js';

export const FONTE_ESTATICA = 'estatica';
export const FONTE_FIREBASE = 'firebase';

/** Fonte ativa: Firebase só quando configurado e no navegador; senão, os dados estáticos. */
export function fonteDeDados() {
  return firebaseDisponivel() ? FONTE_FIREBASE : FONTE_ESTATICA;
}

/**
 * Escolhe a implementação de um serviço: `{ estatica, firebase }`.
 * Sem implementação Firebase (ou sem configuração), usa a estática.
 */
export function escolherImplementacao({ estatica, firebase }) {
  return fonteDeDados() === FONTE_FIREBASE && firebase ? firebase : estatica;
}
