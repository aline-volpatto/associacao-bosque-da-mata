import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// O Vitest roda a partir da raiz do projeto (onde está o package.json).
const lerArquivo = (caminho) => readFileSync(resolve(process.cwd(), caminho), 'utf8');

// Ignora comentários para que os testes olhem só a configuração efetiva.
const semComentarios = (texto) =>
  texto
    .split('\n')
    .filter((linha) => !linha.trim().startsWith('#'))
    .join('\n');

const configuracao = semComentarios(lerArquivo('netlify.toml'));
const robotsTxt = semComentarios(lerArquivo('public/robots.txt'));

// Devolve as tabelas [[nome]] do toml, cada uma até a próxima tabela de topo.
const tabelas = (nome) =>
  configuracao
    .split(/^\[\[/m)
    .filter((trecho) => trecho.startsWith(`${nome}]]`));

const cabecalhosDeTodasAsPaginas = tabelas('headers').find((bloco) => /for\s*=\s*"\/\*"/.test(bloco)) ?? '';

const valorDoCabecalho = (nome) =>
  cabecalhosDeTodasAsPaginas.match(new RegExp(`^\\s*${nome}\\s*=\\s*"([^"]*)"`, 'm'))?.[1];

describe('netlify.toml', () => {
  it('publica a pasta dist com o build do projeto e o Node do .nvmrc', () => {
    expect(configuracao).toMatch(/command\s*=\s*"npm run build"/);
    expect(configuracao).toMatch(/publish\s*=\s*"dist"/);
    const versaoNvmrc = lerArquivo('.nvmrc').trim();
    expect(configuracao).toMatch(new RegExp(`NODE_VERSION\\s*=\\s*"${versaoNvmrc}"`));
  });

  it('tem um bloco de cabeçalhos para todas as páginas', () => {
    expect(cabecalhosDeTodasAsPaginas).not.toBe('');
  });

  it('envia X-Robots-Tag noindex, nofollow para todas as páginas', () => {
    expect(valorDoCabecalho('X-Robots-Tag')).toBe('noindex, nofollow');
  });

  it('define uma CSP sem inline, sem envio de formulários e sem enquadramento', () => {
    const csp = valorDoCabecalho('Content-Security-Policy');
    expect(csp).toBeDefined();
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it('inclui os demais cabeçalhos de segurança', () => {
    expect(valorDoCabecalho('X-Content-Type-Options')).toBe('nosniff');
    expect(valorDoCabecalho('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(valorDoCabecalho('X-Frame-Options')).toBe('DENY');
    expect(valorDoCabecalho('Cross-Origin-Opener-Policy')).toBe('same-origin');
    expect(valorDoCabecalho('Cross-Origin-Resource-Policy')).toBe('same-origin');
    const permissoes = valorDoCabecalho('Permissions-Policy');
    for (const recurso of ['camera', 'microphone', 'geolocation', 'payment', 'usb']) {
      expect(permissoes).toContain(`${recurso}=()`);
    }
  });

  it('tem fallback de rotas do SPA para o index.html sem forçar', () => {
    const [redirect = ''] = tabelas('redirects');
    expect(redirect).toMatch(/from\s*=\s*"\/\*"/);
    expect(redirect).toMatch(/to\s*=\s*"\/index\.html"/);
    expect(redirect).toMatch(/status\s*=\s*200/);
    expect(redirect).not.toMatch(/force\s*=\s*true/);
  });
});

describe('netlify.toml: CSP para o Firebase e o reCAPTCHA (AB-072)', () => {
  const csp = valorDoCabecalho('Content-Security-Policy') ?? '';
  const diretivas = Object.fromEntries(
    csp
      .split(';')
      .map((parte) => parte.trim().split(/\s+/))
      .filter(([nome]) => nome)
      .map(([nome, ...fontes]) => [nome, fontes]),
  );
  const todasAsFontes = Object.values(diretivas).flat();

  it('não libera curingas, https: solto, unsafe-inline, unsafe-eval nem data: em script-src', () => {
    expect(todasAsFontes).not.toContain('*');
    expect(todasAsFontes).not.toContain('https:');
    expect(todasAsFontes).not.toContain('http:');
    expect(todasAsFontes.filter((fonte) => fonte.includes('*'))).toEqual([]);
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    expect(diretivas['script-src']).not.toContain('data:');
  });

  it('libera só hosts https literais e exatos', () => {
    const externas = todasAsFontes.filter((fonte) => !fonte.startsWith("'") && fonte !== 'data:');
    expect(externas.length).toBeGreaterThan(0);
    for (const fonte of externas) {
      expect(fonte).toMatch(/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(\/[a-z]+\/)?$/);
    }
  });

  it('libera o reCAPTCHA nas três diretivas confirmadas na documentação', () => {
    expect(diretivas['script-src']).toEqual(
      expect.arrayContaining(["'self'", 'https://www.google.com/recaptcha/', 'https://www.gstatic.com/recaptcha/']),
    );
    expect(diretivas['frame-src']).toEqual(['https://www.google.com/recaptcha/', 'https://recaptcha.google.com/recaptcha/']);
    expect(diretivas['connect-src']).toContain('https://www.google.com/recaptcha/');
  });

  it.each([
    'https://identitytoolkit.googleapis.com',
    'https://securetoken.googleapis.com',
    'https://firestore.googleapis.com',
    'https://firebasestorage.googleapis.com',
    'https://firebaseinstallations.googleapis.com',
    'https://content-firebaseappcheck.googleapis.com',
  ])('libera %s em connect-src', (host) => {
    expect(diretivas['connect-src']).toContain(host);
  });

  it('não libera o Storage em img-src nem o firebaseapp.com em frame-src', () => {
    expect(diretivas['img-src']).toEqual(["'self'", 'data:']);
    expect(csp).not.toContain('firebaseapp.com');
  });

  it('mantém default-src self e as diretivas restritivas', () => {
    expect(diretivas['default-src']).toEqual(["'self'"]);
    expect(diretivas['object-src']).toEqual(["'none'"]);
    expect(diretivas['form-action']).toEqual(["'none'"]);
    expect(diretivas['frame-ancestors']).toEqual(["'none'"]);
    expect(diretivas['base-uri']).toEqual(["'self'"]);
    expect(diretivas['style-src']).toEqual(["'self'"]);
  });

  it('comenta a fonte ou "a confirmar" para cada host do Firebase e do reCAPTCHA', () => {
    const toml = lerArquivo('netlify.toml');
    const hosts = csp.match(/https:\/\/[a-z0-9.-]+/g) ?? [];
    for (const host of new Set(hosts)) {
      const linhas = toml.split('\n');
      const inicio = linhas.findIndex((linha) => linha.trim().startsWith('#') && linha.includes(host.replace('https://', '')));
      expect(inicio, `${host} sem comentário`).toBeGreaterThan(-1);
      // A fonte pode estar na linha do host ou nas duas seguintes.
      const comentarios = linhas.slice(inicio, inicio + 3).join('\n');
      expect(comentarios, host).toMatch(/16\/12\/2026|a confirmar/);
    }
  });
});

describe('netlify.toml: variáveis do Firebase por contexto (AB-071)', () => {
  const variaveis = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_APP_ID',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
  ];

  function valoresDoContexto(contexto) {
    const inicio = configuracao.indexOf(`[context.${contexto}.environment]`);
    expect(inicio).toBeGreaterThan(-1);
    const bloco = configuracao.slice(inicio).split(/^\[/m)[1] ?? '';
    const valores = {};
    for (const variavel of variaveis) {
      const achado = bloco.match(new RegExp(`^\\s*${variavel}\\s*=\\s*"([^"]*)"`, 'm'));
      expect(achado, `${variavel} ausente em ${contexto}`).not.toBeNull();
      valores[variavel] = achado[1];
    }
    return valores;
  }

  // Produção fala só com o projeto de produção; staging e prévias, só com o de staging.
  const projetoEsperado = {
    production: 'associacao-bmbf',
    'branch-deploy': 'associacao-bmbf-staging',
    'deploy-preview': 'associacao-bmbf-staging',
  };

  it.each(Object.keys(projetoEsperado))('o contexto %s aponta para o projeto certo, sem placeholder', (contexto) => {
    const v = valoresDoContexto(contexto);
    const projeto = projetoEsperado[contexto];
    for (const [nome, valor] of Object.entries(v)) {
      expect(valor, nome).not.toBe('');
      expect(valor, nome).not.toContain('COLOQUE_AQUI');
    }
    expect(v.VITE_FIREBASE_PROJECT_ID).toBe(projeto);
    expect(v.VITE_FIREBASE_AUTH_DOMAIN).toBe(`${projeto}.firebaseapp.com`);
    expect(v.VITE_FIREBASE_STORAGE_BUCKET).toBe(`${projeto}.firebasestorage.app`);
    expect(v.VITE_FIREBASE_API_KEY).toMatch(/^AIza[\w-]{35}$/);
    expect(v.VITE_FIREBASE_MESSAGING_SENDER_ID).toMatch(/^\d+$/);
    // O appId leva o número do remetente: um appId de outro projeto não passa.
    expect(v.VITE_FIREBASE_APP_ID).toMatch(new RegExp(`^1:${v.VITE_FIREBASE_MESSAGING_SENDER_ID}:web:[0-9a-f]+$`));
  });

  it('staging e prévias usam o mesmo projeto, e a produção não divide nada com eles', () => {
    expect(valoresDoContexto('deploy-preview')).toEqual(valoresDoContexto('branch-deploy'));
    const producao = valoresDoContexto('production');
    const staging = valoresDoContexto('branch-deploy');
    for (const variavel of variaveis) {
      expect(producao[variavel], variavel).not.toBe(staging[variavel]);
    }
  });
});

describe('robots.txt', () => {
  it('não bloqueia o rastreamento, para o buscador conseguir ler o noindex', () => {
    expect(robotsTxt).not.toMatch(/^\s*Disallow:\s*\/\*?\s*$/im);
    expect(robotsTxt).toMatch(/^User-agent:\s*\*$/m);
    expect(robotsTxt).toMatch(/^Allow:\s*\/$/m);
  });
});
