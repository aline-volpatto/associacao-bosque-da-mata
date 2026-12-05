import Placeholder from '../pages/Placeholder/Placeholder.jsx';

// Convenção: cada página vive em src/pages/<Nome>/<Nome>.page.jsx e exporta `path` (um path
// de src/routes.js) e o componente como default. O App encontra os módulos com
// import.meta.glob e entrega aqui; rota sem página mostra o Placeholder ("Em construção").

/**
 * Monta o mapa path → componente a partir dos módulos de página.
 *
 * Lança erro, citando o arquivo, se uma página não exportar `path` (string) e um componente
 * função como default, se declarar um path que não existe em routes.js ou se repetir o path
 * de outra página. Como o App chama esta função ao ser importado, o erro aparece no teste do
 * App (src/App.test.jsx) e na pré-renderização (AB-009), que também importa o App.
 *
 * O default precisa ser uma função: `React.memo` e `React.lazy` devolvem objetos e não são
 * aceitos; exporte o componente diretamente.
 */
export function buildPageMap(modules, routePaths) {
  const knownPaths = new Set(routePaths);
  const fileByPath = new Map();
  const pages = new Map();

  for (const [file, { path, default: Component }] of Object.entries(modules)) {
    if (typeof path !== 'string' || typeof Component !== 'function') {
      throw new Error(`Página ${file}: exporte "path" (string) e o componente como default.`);
    }
    if (!knownPaths.has(path)) {
      throw new Error(`Página ${file}: o path "${path}" não existe em src/routes.js.`);
    }
    if (fileByPath.has(path)) {
      throw new Error(
        `Páginas ${fileByPath.get(path)} e ${file} declaram o mesmo path "${path}".`,
      );
    }
    fileByPath.set(path, file);
    pages.set(path, Component);
  }

  return pages;
}

/** Componente da rota: a página declarada para o path ou, se não houver, o Placeholder. */
export function pageFor(pages, path) {
  return pages.get(path) ?? Placeholder;
}
