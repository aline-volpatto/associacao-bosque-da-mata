// Pré-renderização: gera um HTML estático por rota a partir do build do Vite.
// Uso (no script "build" do package.json, depois dos dois `vite build`):
//   node scripts/prerender.mjs
// Lê dist/index.html como modelo, renderiza cada rota com o bundle SSR
// (dist-ssr/entry-server.js) e grava dist/<rota>/index.html e dist/404.html.
// No fim, apaga a pasta dist-ssr, que só serve para este passo.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { notFoundRoute, routes } from '../src/routes.js';
import { getPets } from '../src/services/index.js';

const ROOT_ELEMENT = /<div id="root"><\/div>/;
const TITLE_ELEMENT = /<title>[\s\S]*?<\/title>/;
const SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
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

/**
 * Páginas a gerar: as rotas fixas e uma por pet na rota dinâmica /espaco-pet/:pet.
 * O slug vira nome de pasta, então só aceita letras minúsculas, números e hífen.
 */
export function pagesToRender(routeList, pets) {
  const fixed = routeList
    .filter((route) => !route.dynamic)
    .map(({ path, documentTitle }) => ({ path, documentTitle }));

  const petRoute = routeList.find((route) => route.dynamic && route.path.endsWith('/:pet'));
  const petPages = petRoute
    ? pets.map(({ slug }) => {
        if (!SAFE_SLUG.test(slug)) throw new Error(`Slug de pet inválido para pré-renderizar: ${JSON.stringify(slug)}`);
        return { path: petRoute.path.replace(':pet', slug), documentTitle: petRoute.documentTitle };
      })
    : [];

  return [...fixed, ...petPages];
}

/** Arquivo de saída da rota: "/" → dist/index.html; "/calendario" → dist/calendario/index.html. */
export function outputFileFor(path, distDir) {
  return join(distDir, ...path.split('/').filter(Boolean), 'index.html');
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
  return problems;
}

function writePage(file, html) {
  const problems = findPageProblems(html);
  if (problems.length > 0) throw new Error(`${file}: ${problems.join('; ')}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

async function loadSsrRender(ssrDir) {
  const { render } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
  return render;
}

/** `loadRender` existe para os testes trocarem o bundle SSR por uma função simples. */
export async function prerender({ distDir, ssrDir, loadRender = loadSsrRender }) {
  try {
    const template = readFileSync(join(distDir, 'index.html'), 'utf8');
    const render = await loadRender(ssrDir);
    const pages = pagesToRender(routes, await getPets());

    for (const page of pages) {
      writePage(outputFileFor(page.path, distDir), injectPage(template, { ...page, html: render(page.path) }));
    }
    writePage(
      join(distDir, '404.html'),
      injectPage(template, { html: render(NOT_FOUND_RENDER_URL), documentTitle: notFoundRoute.documentTitle }),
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
