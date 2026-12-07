const withoutTrailingSlash = (path) => path.replace(/\/+$/, '') || '/';

/**
 * Diz se o HTML que já veio na página pode ser hidratado. `prerenderedPath` é a rota
 * marcada pelo scripts/prerender.mjs no #root (ausente em desenvolvimento e no 404.html);
 * só vale hidratar quando ela é a rota aberta, ignorando a barra final.
 */
export function shouldHydrate(prerenderedPath, pathname) {
  return Boolean(prerenderedPath) && withoutTrailingSlash(prerenderedPath) === withoutTrailingSlash(pathname);
}
