import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout/Layout.jsx';
import NotFound from './pages/NotFound/NotFound.jsx';
import Placeholder from './pages/Placeholder/Placeholder.jsx';
import { notFoundRoute, routes } from './routes.js';

// O roteador (BrowserRouter) fica em main.jsx, para o App poder ser testado com MemoryRouter.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {routes.map(({ path, title, documentTitle }) => (
          <Route
            key={path}
            path={path}
            element={<Placeholder title={title} documentTitle={documentTitle} />}
          />
        ))}
        <Route path={notFoundRoute.path} element={<NotFound />} />
      </Route>
    </Routes>
  );
}
