import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { act, createElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import * as entryServer from '../src/entry-server.jsx';
import {
  escapeHtml,
  findPageProblems,
  injectPage,
  outputFileFor,
  pagesToRender,
  prerender,
} from './prerender.mjs';

const { render, routes, notFoundRoute } = entryServer;

// Modelo real (o mesmo index.html que o Vite usa para gerar dist/index.html).
const template = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

const staticPaths = routes.filter((route) => !route.dynamic).map((route) => route.path);

describe('pagesToRender', () => {
  it('gera todas as rotas fixas, incluindo o Início, e pula as dinâmicas', () => {
    const paths = pagesToRender(routes, []).map((page) => page.path);
    expect(paths).toEqual(staticPaths);
    expect(paths).toContain('/');
    expect(paths.some((path) => path.includes(':'))).toBe(false);
  });

  it('cada página leva o título da própria rota', () => {
    const page = pagesToRender(routes, []).find(({ path }) => path === '/calendario');
    expect(page.documentTitle).toBe('Calendário · Associação de Moradores · Bosque da Mata');
  });

  it('gera uma página por pet a partir de getPetsComTitulo()', () => {
    const pets = [{ slug: 'pet-exemplo-1' }, { slug: 'gato-2' }];
    const petPages = pagesToRender(routes, pets).filter(({ path }) => path.startsWith('/espaco-pet/'));
    expect(petPages.map(({ path }) => path)).toEqual([
      '/espaco-pet/registrar',
      '/espaco-pet/pet-exemplo-1',
      '/espaco-pet/gato-2',
    ]);
  });

  it('gera uma página por categoria de serviços, com o título dela', () => {
    const categories = [{ slug: 'categoria-exemplo', documentTitle: 'Categoria exemplo · Site' }];
    expect(pagesToRender(routes, [], categories).at(-1)).toEqual({
      path: '/servicos-do-bosque/categoria/categoria-exemplo',
      documentTitle: 'Categoria exemplo · Site',
    });
  });

  it('gera uma página por profissional, com o título dele', () => {
    const professionals = [{ slug: '1', documentTitle: 'Exemplo Um · Site' }];
    expect(pagesToRender(routes, [], [], professionals).at(-1)).toEqual({
      path: '/servicos-do-bosque/profissional/1',
      documentTitle: 'Exemplo Um · Site',
    });
  });

  it.each(['../fora', 'a/b', ''])('recusa identificador de profissional inseguro %j', (slug) => {
    expect(() => pagesToRender(routes, [], [], [{ slug }])).toThrow(/Slug de profissional inválido/);
  });

  it.each(['../fora', 'a/b', ''])('recusa slug de categoria inseguro %j', (slug) => {
    expect(() => pagesToRender(routes, [], [{ slug }])).toThrow(/Slug de categoria inválido/);
  });

  it.each(['../fora', 'Maiúscula', 'com espaço', 'a/b', ''])('recusa slug inseguro %j', (slug) => {
    expect(() => pagesToRender(routes, [{ slug }])).toThrow(/Slug de pet inválido/);
  });
});

describe('slug de pet igual a rota fixa', () => {
  it('é recusado, para não sobrescrever a página de registro', () => {
    expect(() => pagesToRender(routes, [{ slug: 'registrar' }])).toThrow(/rota fixa/);
  });
});

describe('outputFileFor', () => {
  it.each(['/../fora', '/a/..', '/Com Maiúscula', '/pagina.html', '/:pet'])('recusa a rota insegura %j', (path) => {
    expect(() => outputFileFor(path, 'dist')).toThrow(/Rota inválida/);
  });

  it('o Início vai para dist/index.html e as demais para dist/<rota>/index.html', () => {
    expect(outputFileFor('/', 'dist')).toBe(join('dist', 'index.html'));
    expect(outputFileFor('/calendario', 'dist')).toBe(join('dist', 'calendario', 'index.html'));
    expect(outputFileFor('/espaco-pet/registrar', 'dist')).toBe(join('dist', 'espaco-pet', 'registrar', 'index.html'));
  });
});

describe('injectPage', () => {
  it('coloca o HTML no #root, marca a rota e troca o <title> com escape', () => {
    const html = injectPage(template, {
      html: '<h1>Página</h1>',
      documentTitle: 'Pais & filhos <script>',
      path: '/quem-somos',
    });
    expect(html).toContain('<div id="root" data-prerendered-path="/quem-somos"><h1>Página</h1></div>');
    expect(html).toContain('<title>Pais &amp; filhos &lt;script&gt;</title>');
    expect(html.match(/<title>/g)).toHaveLength(1);
  });

  it('sem path, não marca o #root (a página 404 não é hidratada)', () => {
    const html = injectPage(template, { html: '<p>x</p>', documentTitle: 'T' });
    expect(html).toContain('<div id="root"><p>x</p></div>');
  });

  it('não interpreta "$" do conteúdo como padrão de substituição', () => {
    const html = injectPage(template, { html: '<p>R$ 10 $&</p>', documentTitle: "$' e $1" });
    expect(html).toContain('<p>R$ 10 $&</p>');
    expect(html).toContain("<title>$&#39; e $1</title>");
  });

  it('falha se o modelo não tiver #root vazio ou <title>', () => {
    expect(() => injectPage('<title>x</title>', { html: '', documentTitle: 'T' })).toThrow(/root/);
    expect(() => injectPage('<div id="root"></div>', { html: '', documentTitle: 'T' })).toThrow(/title/);
  });
});

describe('escapeHtml', () => {
  it('escapa os caracteres especiais do HTML', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});

describe('findPageProblems', () => {
  it('aponta falta de noindex e estilo/script embutidos', () => {
    expect(findPageProblems('<p style="color:red"></p><style></style><script>alert(1)</script>')).toEqual([
      'sem meta robots noindex, nofollow',
      'atributo style embutido',
      'elemento <style> embutido',
      '<script> embutido (sem src)',
    ]);
  });
});

describe('findPageProblems: eventos e endereços javascript:', () => {
  const page = (body) => `<meta name="robots" content="noindex, nofollow" />${body}`;

  it.each([
    '<img src="/x.png" onerror="alert(1)">',
    '<body ONLOAD = "x()">',
  ])('aponta atributo de evento em %s', (body) => {
    expect(findPageProblems(page(body))).toEqual(['atributo de evento (on*=) embutido']);
  });

  it.each([
    '<a href="javascript:alert(1)">x</a>',
    "<a href=' JavaScript:void(0)'>x</a>",
  ])('aponta endereço javascript: em %s', (body) => {
    expect(findPageProblems(page(body))).toEqual(['endereço "javascript:"']);
  });

  it('não acusa texto comum da página', () => {
    expect(findPageProblems(page('<p>Aulas de javascript: segunda. Reunião online = sim.</p>'))).toEqual([]);
  });
});

describe('HTML gerado com a renderização real', () => {
  it.each(staticPaths)('%s: noindex, título e h1 próprios, sem estilo nem script embutido', (path) => {
    const route = routes.find((item) => item.path === path);
    const html = injectPage(template, { html: render(path), documentTitle: route.documentTitle, path });

    expect(findPageProblems(html)).toEqual([]);
    expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(html).toContain(`<title>${escapeHtml(route.documentTitle)}</title>`);
    expect(html).toContain(`<h1 tabindex="-1">${escapeHtml(route.title)}</h1>`);
    expect(html).not.toMatch(/\sstyle=|<style|<script(?![^>]*\ssrc=)/);
  });

  it('a página 404 mostra "Página não encontrada"', () => {
    const html = injectPage(template, { html: render('/404'), documentTitle: notFoundRoute.documentTitle });
    expect(findPageProblems(html)).toEqual([]);
    expect(html).toContain(`<h1 tabindex="-1">${notFoundRoute.title}</h1>`);
  });
});

// Hidrata no navegador (jsdom) o HTML gerado para `serverPath`, abrindo `clientPath`,
// e devolve os avisos que o React escreveu no console.
async function hydrationMessages(serverPath, clientPath = serverPath) {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  const warnings = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const container = document.createElement('div');
  container.innerHTML = render(serverPath);
  document.body.append(container);

  let root;
  await act(async () => {
    root = hydrateRoot(
      container,
      // Arquivo .js (sem JSX): o mesmo que <MemoryRouter initialEntries={[clientPath]}><App /></MemoryRouter>.
      createElement(MemoryRouter, { initialEntries: [clientPath] }, createElement(App)),
      { onRecoverableError: (error) => console.error(error) },
    );
  });
  await act(async () => root.unmount());
  return [...errors.mock.calls, ...warnings.mock.calls];
}

describe('hidratação', () => {
  // Avisa o React de que o teste usa act(): páginas que atualizam depois de hidratar
  // (ex.: o calendário) não geram o aviso "environment is not configured to support act".
  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it.each(staticPaths)('%s hidrata sem avisos no console', async (path) => {
    expect(await hydrationMessages(path)).toEqual([]);
  });

  it('uma página de categoria hidrata sem avisos no console', async () => {
    const [{ slug }] = await entryServer.getCategoriasDeServicos();
    expect(await hydrationMessages(`/servicos-do-bosque/categoria/${slug}`)).toEqual([]);
  });

  // Cadastros reais: a falha mostra só a contagem, porque a saída do CI é pública.
  it('uma página de profissional hidrata sem avisos no console', async () => {
    const [{ id }] = await entryServer.getProfissionais();
    expect((await hydrationMessages(`/servicos-do-bosque/profissional/${id}`)).length).toBe(0);
  });

  it('controle: HTML de outra rota gera aviso (por isso o main.jsx compara a rota antes de hidratar)', async () => {
    expect((await hydrationMessages('/', '/calendario')).length).toBeGreaterThan(0);
  });
});

describe('prerender', () => {
  let workDir;

  beforeEach(() => {
    workDir = mkdtempSync(join(tmpdir(), 'prerender-'));
  });

  afterEach(() => {
    rmSync(workDir, { recursive: true, force: true });
  });

  it('grava uma pasta por rota, o 404.html e apaga a pasta SSR intermediária', async () => {
    const distDir = join(workDir, 'dist');
    const ssrDir = join(workDir, 'dist-ssr');
    mkdirSync(distDir);
    mkdirSync(ssrDir);
    writeFileSync(join(distDir, 'index.html'), template);
    writeFileSync(join(ssrDir, 'entry-server.js'), '');
    // Bundle com render falso (um h1 com a URL) e as rotas e pets de verdade.
    const loadBundle = async () => ({ ...entryServer, render: (url) => `<h1>${url}</h1>` });

    const total = await prerender({ distDir, ssrDir, loadBundle });

    const pets = await entryServer.getPetsComTitulo();
    const categories = await entryServer.getCategoriasDeServicos();
    expect(categories.length).toBeGreaterThan(0);
    const professionals = await entryServer.getProfissionais();
    expect(professionals.length).toBeGreaterThan(0);
    expect(total).toBe(staticPaths.length + pets.length + categories.length + professionals.length + 1);
    // Cadastros reais: a falha mostra só os ids, porque a saída do CI é pública.
    const incomplete = professionals.filter(({ id, nome }) => {
      const html = readFileSync(outputFileFor(`/servicos-do-bosque/profissional/${id}`, distDir), 'utf8');
      const title = `<title>${escapeHtml(entryServer.documentTitleFor(nome))}</title>`;
      return !html.includes(title) || !html.includes('<meta name="robots" content="noindex, nofollow" />');
    });
    expect(incomplete.map(({ id }) => id)).toEqual([]);
    for (const { slug, nome } of categories) {
      const html = readFileSync(outputFileFor(`/servicos-do-bosque/categoria/${slug}`, distDir), 'utf8');
      expect(html).toContain(`<title>${escapeHtml(entryServer.documentTitleFor(nome))}</title>`);
      expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
    }
    for (const path of staticPaths) {
      const html = readFileSync(outputFileFor(path, distDir), 'utf8');
      expect(html).toContain(`<h1>${path}</h1>`);
      expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
    }
    for (const { slug, documentTitle } of pets) {
      const html = readFileSync(outputFileFor(`/espaco-pet/${slug}`, distDir), 'utf8');
      expect(html).toContain(`<title>${escapeHtml(documentTitle)}</title>`);
    }
    expect(readFileSync(join(distDir, '404.html'), 'utf8')).toContain(
      `<title>${escapeHtml(notFoundRoute.documentTitle)}</title>`,
    );
    expect(existsSync(ssrDir)).toBe(false);
  });

  it('apaga a pasta SSR mesmo quando falha', async () => {
    const ssrDir = join(workDir, 'dist-ssr');
    mkdirSync(ssrDir);
    await expect(prerender({ distDir: join(workDir, 'inexistente'), ssrDir })).rejects.toThrow();
    expect(existsSync(ssrDir)).toBe(false);
  });
});
