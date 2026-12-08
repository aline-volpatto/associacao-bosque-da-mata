import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';

// O scripts/prerender.mjs lê as rotas, os pets e as categorias de serviços por este bundle,
// já resolvidos pelo Vite.
export { documentTitleFor, notFoundRoute, routes } from './routes.js';
export { getCategoriasDeServicos, getPets } from './services/index.js';

// Entrada da pré-renderização (scripts/prerender.mjs): o mesmo App do main.jsx,
// com StaticRouter no lugar do BrowserRouter, renderizado para HTML em Node.
export function render(url) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}
