// Pré-renderização: gera um HTML estático por rota a partir do build do Vite.
// Uso (no script "build" do package.json, depois dos dois `vite build`):
//   node scripts/prerender.mjs
// Lê dist/index.html como modelo, renderiza cada rota com o bundle SSR
// (dist-ssr/entry-server.js, que também entrega as rotas, os pets, as categorias de
// serviços e os profissionais: o Node não lê src/ direto) e grava dist/<rota>/index.html e dist/404.html.
// No fim, apaga a pasta dist-ssr, que só serve para este passo.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ID_PATTERN as SAFE_SLUG, isValidId } from '../src/lib/servicos/id.js';

const ROOT_ELEMENT = /<div id="root"><\/div>/;
const TITLE_ELEMENT = /<title>[\s\S]*?<\/title>/;
// Caminho usado só para renderizar a página "não encontrada" (nenhuma rota o atende).
export const NOT_FOUND_RENDER_URL = '/404';

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Uma página por item na rota dinâmica terminada em `param`. O slug vira nome de pasta e segue
// a regra única de id (src/lib/servicos/id.js). Se há itens e nenhuma rota dinâmica casa com
// `param` (parâmetro renomeado), lança erro: devolver [] sumiria com as páginas em silêncio.
function dynamicPages(routeList, { param, label, items, fixedPaths }) {
  const dynamicRoute = routeList.find((route) => route.dynamic && route.path.endsWith(`/${param}`));
  if (!dynamicRoute) {
    if (items.length === 0) return [];
    throw new Error(
      `Nenhuma rota dinâmica termina em "/${param}", mas há ${items.length} ${label}(s) para pré-renderizar. ` +
        'O parâmetro da rota foi renomeado? As páginas sumiriam do build.',
    );
  }

  return items.map(({ slug, documentTitle = dynamicRoute.documentTitle }) => {
    if (!isValidId(slug)) throw new Error(`Slug de ${label} inválido para pré-renderizar: ${JSON.stringify(slug)}`);
    const path = dynamicRoute.path.replace(param, slug);
    // Um pet com slug "registrar", por exemplo, sobrescreveria a página de registro.
    if (fixedPaths.has(path)) throw new Error(`Slug de ${label} coincide com uma rota fixa: ${JSON.stringify(slug)}`);
    return { path, documentTitle };
  });
}

/**
 * Páginas a gerar: as rotas fixas, uma por pet em /espaco-pet/:pet, uma por categoria de
 * serviços em /servicos-do-bosque/categoria/:categoria e uma por profissional em
 * /servicos-do-bosque/profissional/:id (categorias e profissionais com o próprio título).
 */
export function pagesToRender(routeList, pets, categories = [], professionals = []) {
  const fixed = routeList
    .filter((route) => !route.dynamic)
    .map(({ path, documentTitle }) => ({ path, documentTitle }));
  const fixedPaths = new Set(fixed.map(({ path }) => path));
  const petItems = pets.map(({ slug, documentTitle }) => ({ slug, documentTitle }));

  return [
    ...fixed,
    ...dynamicPages(routeList, { param: ':pet', label: 'pet', items: petItems, fixedPaths }),
    ...dynamicPages(routeList, { param: ':categoria', label: 'categoria', items: categories, fixedPaths }),
    ...dynamicPages(routeList, { param: ':id', label: 'profissional', items: professionals, fixedPaths }),
  ];
}

/**
 * Arquivo de saída da rota: "/" → dist/index.html; "/calendario" → dist/calendario/index.html.
 * Cada trecho do caminho vira nome de pasta, então segue a mesma regra do slug.
 */
export function outputFileFor(path, distDir) {
  const segments = path.split('/').filter(Boolean);
  if (!segments.every((segment) => SAFE_SLUG.test(segment))) {
    throw new Error(`Rota inválida para pré-renderizar: ${JSON.stringify(path)}`);
  }
  return join(distDir, ...segments, 'index.html');
}

/**
 * Coloca o HTML da página dentro do #root e troca o <title>.
 * Com `path`, marca o #root com data-prerendered-path para o main.jsx saber se pode hidratar.
 */
export function injectPage(template, { html, documentTitle, path }) {
  if (!ROOT_ELEMENT.test(template)) throw new Error('Modelo sem <div id="root"></div>.');
  if (!TITLE_ELEMENT.test(template)) throw new Error('Modelo sem <title>.');

  const rootAttributes = path ? ` data-prerendered-path="${escapeHtml(path)}"` : '';
  // Funções de substituição evitam que "$" no conteúdo seja lido como padrão do replace.
  return template
    .replace(TITLE_ELEMENT, () => `<title>${escapeHtml(documentTitle)}</title>`)
    .replace(ROOT_ELEMENT, () => `<div id="root"${rootAttributes}>${html}</div>`);
}

/** Problemas de um HTML gerado: falta de noindex ou estilo/script embutido (a CSP bloqueia). */
export function findPageProblems(html) {
  const problems = [];
  if (!html.includes('<meta name="robots" content="noindex, nofollow"')) problems.push('sem meta robots noindex, nofollow');
  if (/\sstyle=/i.test(html)) problems.push('atributo style embutido');
  if (/<style[\s>]/i.test(html)) problems.push('elemento <style> embutido');
  if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(html)) problems.push('<script> embutido (sem src)');
  if (/<[^>]*\son[a-z]+\s*=/i.test(html)) problems.push('atributo de evento (on*=) embutido');
  if (/<[^>]*=\s*["']?\s*javascript:/i.test(html)) problems.push('endereço "javascript:"');
  return problems;
}

function writePage(file, html) {
  const problems = findPageProblems(html);
  if (problems.length > 0) throw new Error(`${file}: ${problems.join('; ')}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const REQUIRED_EXPORTS = [
  'render',
  'routes',
  'notFoundRoute',
  'documentTitleFor',
  'getPetsComTitulo',
  'getCategoriasDeServicos',
  'getProfissionais',
];

/** Confere que o bundle SSR exporta o que o pré-renderizador usa; senão o erro seria "x is not a function". */
export function assertBundleExports(bundle) {
  const missing = REQUIRED_EXPORTS.filter((name) => bundle?.[name] === undefined || bundle[name] === null);
  if (missing.length > 0) {
    throw new Error(`O bundle SSR (dist-ssr/entry-server.js) não exporta: ${missing.join(', ')}.`);
  }
}

/** Renderiza a rota; qualquer falha diz qual rota era. */
function renderRoute(render, route) {
  try {
    return render(route);
  } catch (error) {
    throw new Error(`Falha ao renderizar a rota ${JSON.stringify(route)}: ${error?.message ?? error}`, { cause: error });
  }
}

const loadSsrBundle = (ssrDir) => import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);

/** `loadBundle` existe para os testes trocarem o bundle SSR. */
export async function prerender({ distDir, ssrDir, loadBundle = loadSsrBundle }) {
  try {
    const template = readFileSync(join(distDir, 'index.html'), 'utf8');
    const bundle = await loadBundle(ssrDir);
    assertBundleExports(bundle);
    const { render, routes, notFoundRoute, documentTitleFor } = bundle;
    const { getPetsComTitulo, getCategoriasDeServicos, getProfissionais } = bundle;
    const categories = (await getCategoriasDeServicos()).map(({ slug, nome }) => ({
      slug,
      documentTitle: documentTitleFor(nome),
    }));
    const professionals = (await getProfissionais()).map(({ id, nome }) => ({
      slug: id,
      documentTitle: documentTitleFor(nome),
    }));
    const pages = pagesToRender(routes, await getPetsComTitulo(), categories, professionals);

    for (const page of pages) {
      writePage(outputFileFor(page.path, distDir), injectPage(template, { ...page, html: renderRoute(render, page.path) }));
    }
    writePage(
      join(distDir, '404.html'),
      injectPage(template, { html: renderRoute(render, NOT_FOUND_RENDER_URL), documentTitle: notFoundRoute.documentTitle }),
    );

    return pages.length + 1;
  } finally {
    rmSync(ssrDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const total = await prerender({ distDir: resolve('dist'), ssrDir: resolve('dist-ssr') });
  console.log(`Pré-renderização: ${total} páginas geradas em dist/.`);
}
