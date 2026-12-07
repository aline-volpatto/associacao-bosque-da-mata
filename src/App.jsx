import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout/Layout.jsx';
import { buildPageMap, pageFor } from './lib/pages.js';
import NotFound from './pages/NotFound/NotFound.jsx';
import { notFoundRoute, routes } from './routes.js';

// Páginas descobertas pela convenção src/pages/<Nome>/<Nome>.page.jsx (ver src/lib/pages.js).
// Erro de convenção (path repetido ou fora de routes.js) faz o import do App falhar: aparece
// no teste do App e na pré-renderização, que também importa o App.
const pages = buildPageMap(
  import.meta.glob('./pages/*/*.page.jsx', { eager: true }),
  routes.map((route) => route.path),
);

// O roteador (BrowserRouter) fica em main.jsx, para o App poder ser testado com MemoryRouter.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {routes.map(({ path, title, documentTitle }) => {
          const Page = pageFor(pages, path);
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
