import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// O Vitest roda a partir da raiz do projeto (onde está o package.json).
const lerArquivo = (caminho) => readFileSync(resolve(process.cwd(), caminho), 'utf8');

const netlifyToml = lerArquivo('netlify.toml');
const robotsTxt = lerArquivo('public/robots.txt');

// Ignora comentários para que os testes olhem só a configuração efetiva.
const semComentarios = (texto) =>
  texto
    .split('\n')
    .filter((linha) => !linha.trim().startsWith('#'))
    .join('\n');

const configuracao = semComentarios(netlifyToml);

const valorDoCabecalho = (nome) => {
  const encontrado = configuracao.match(new RegExp(`^\\s*${nome}\\s*=\\s*"([^"]*)"`, 'm'));
  return encontrado?.[1];
};

describe('netlify.toml', () => {
  it('publica a pasta dist com o build do projeto e Node 22', () => {
    expect(configuracao).toMatch(/command\s*=\s*"npm run build"/);
    expect(configuracao).toMatch(/publish\s*=\s*"dist"/);
    expect(configuracao).toMatch(/NODE_VERSION\s*=\s*"22"/);
  });

  it('envia X-Robots-Tag noindex, nofollow para todas as páginas', () => {
    expect(configuracao).toMatch(/for\s*=\s*"\/\*"/);
    expect(valorDoCabecalho('X-Robots-Tag')).toBe('noindex, nofollow');
  });

  it('define uma CSP sem unsafe-inline e sem permitir enquadramento', () => {
    const csp = valorDoCabecalho('Content-Security-Policy');
    expect(csp).toBeDefined();
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it('inclui os demais cabeçalhos de segurança', () => {
    expect(valorDoCabecalho('X-Content-Type-Options')).toBe('nosniff');
    expect(valorDoCabecalho('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(valorDoCabecalho('X-Frame-Options')).toBe('DENY');
    const permissoes = valorDoCabecalho('Permissions-Policy');
    for (const recurso of ['camera', 'microphone', 'geolocation', 'payment', 'usb']) {
      expect(permissoes).toContain(`${recurso}=()`);
    }
  });

  it('tem fallback de rotas do SPA para o index.html sem forçar', () => {
    const redirect = configuracao.match(/\[\[redirects\]\]([\s\S]*?)(?=\n\[|$)/)?.[1] ?? '';
    expect(redirect).toMatch(/from\s*=\s*"\/\*"/);
    expect(redirect).toMatch(/to\s*=\s*"\/index\.html"/);
    expect(redirect).toMatch(/status\s*=\s*200/);
    expect(redirect).not.toMatch(/force\s*=\s*true/);
  });
});

describe('robots.txt', () => {
  it('não bloqueia o rastreamento, para o buscador conseguir ler o noindex', () => {
    const regras = semComentarios(robotsTxt);
    expect(regras).not.toMatch(/^\s*Disallow:\s*\/\s*$/im);
    expect(regras).toMatch(/^User-agent:\s*\*$/m);
    expect(regras).toMatch(/^Allow:\s*\/$/m);
  });
});
