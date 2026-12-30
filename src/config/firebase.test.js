import { lerConfigFirebase } from './firebase.js';

const ambienteCompleto = {
  VITE_FIREBASE_API_KEY: 'chave-de-teste',
  VITE_FIREBASE_AUTH_DOMAIN: 'teste.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'projeto-de-teste',
  VITE_FIREBASE_STORAGE_BUCKET: 'teste.firebasestorage.app',
  VITE_FIREBASE_APP_ID: '1:123:web:abc',
  VITE_FIREBASE_MESSAGING_SENDER_ID: '123',
};

describe('lerConfigFirebase', () => {
  it('monta a configuração quando todas as variáveis estão preenchidas', () => {
    expect(lerConfigFirebase(ambienteCompleto)).toEqual({
      configurado: true,
      config: {
        apiKey: 'chave-de-teste',
        authDomain: 'teste.firebaseapp.com',
        projectId: 'projeto-de-teste',
        storageBucket: 'teste.firebasestorage.app',
        appId: '1:123:web:abc',
        messagingSenderId: '123',
      },
    });
  });

  it('devolve "não configurado" sem nenhuma variável', () => {
    const resultado = lerConfigFirebase({});
    expect(resultado.configurado).toBe(false);
    expect(resultado.faltando).toHaveLength(6);
  });

  it('lista só as variáveis ausentes ou vazias', () => {
    const resultado = lerConfigFirebase({ ...ambienteCompleto, VITE_FIREBASE_APP_ID: '  ', VITE_FIREBASE_API_KEY: undefined });
    expect(resultado).toEqual({
      configurado: false,
      faltando: ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_APP_ID'],
    });
  });

  it('trata o placeholder COLOQUE_AQUI do netlify.toml como não configurado', () => {
    const resultado = lerConfigFirebase({ ...ambienteCompleto, VITE_FIREBASE_PROJECT_ID: 'COLOQUE_AQUI' });
    expect(resultado).toEqual({ configurado: false, faltando: ['VITE_FIREBASE_PROJECT_ID'] });
  });

  it('não está configurado no ambiente de testes (sem valores reais no repositório)', () => {
    expect(lerConfigFirebase().configurado).toBe(false);
  });
});
