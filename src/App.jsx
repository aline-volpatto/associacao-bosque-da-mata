import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout/Layout.jsx';
import NotFound from './pages/NotFound/NotFound.jsx';
import Placeholder from './pages/Placeholder/Placeholder.jsx';
import { notFoundRoute, routes } from './routes.js';

// Cada página vive em src/pages/<Nome>/<Nome>.page.jsx e exporta `path` (um path de
// routes.js) e o componente como default. Rota sem página mostra o Placeholder.
const pageModules = import.meta.glob('./pages/*/*.page.jsx', { eager: true });

/**
 * Monta o mapa path → componente a partir dos módulos de página.
 * Falha cedo (no carregamento do App, logo no teste e no build) se uma página não
 * exportar `path` e o componente, declarar um path fora de routes.js ou repetir um path.
 */
// eslint-disable-next-line react-refresh/only-export-components -- função pura exportada só para teste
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

const pages = buildPageMap(
  pageModules,
  routes.map((route) => route.path),
);

// O roteador (BrowserRouter) fica em main.jsx, para o App poder ser testado com MemoryRouter.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {routes.map(({ path, title, documentTitle }) => {
          const Page = pages.get(path) ?? Placeholder;
          return (
            <Route
              key={path}
              path={path}
              element={<Page title={title} documentTitle={documentTitle} />}
            />
          );
        })}
        <Route path={notFoundRoute.path} element={<NotFound />} />
      </Route>
    </Routes>
  );
}
