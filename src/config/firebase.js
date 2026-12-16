// Configuração do Firebase por ambiente (AB-071).
// As chaves web do Firebase são públicas por desenho: a segurança está nas regras
// do Firestore/Storage e no App Check, não em esconder estes valores. Mesmo assim,
// nenhum valor real fica no repositório: eles vêm das variáveis VITE_FIREBASE_*
// definidas por contexto no netlify.toml (ou num .env local, que o Git ignora).

/** Variável de ambiente de cada campo da configuração web do Firebase. */
const VARIAVEIS_POR_CAMPO = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  appId: 'VITE_FIREBASE_APP_ID',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
};

const MARCADOR_DE_PLACEHOLDER = 'COLOQUE_AQUI';

const estaPreenchida = (valor) =>
  typeof valor === 'string' && valor.trim() !== '' && !valor.includes(MARCADOR_DE_PLACEHOLDER);

/**
 * Lê a configuração do Firebase a partir do ambiente.
 * Devolve `{ configurado: true, config }` quando todas as variáveis estão preenchidas,
 * ou `{ configurado: false, faltando }` com os nomes das variáveis ausentes ou ainda com placeholder.
 */
export function lerConfigFirebase(env = import.meta.env) {
  const config = {};
  const faltando = [];

  for (const [campo, variavel] of Object.entries(VARIAVEIS_POR_CAMPO)) {
    if (estaPreenchida(env[variavel])) config[campo] = env[variavel].trim();
    else faltando.push(variavel);
  }

  return faltando.length === 0 ? { configurado: true, config } : { configurado: false, faltando };
}
