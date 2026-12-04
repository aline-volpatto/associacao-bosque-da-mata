import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';

const container = document.getElementById('root');

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const withoutTrailingSlash = (path) => path.replace(/\/+$/, '') || '/';

// scripts/prerender.mjs marca o #root com a rota pré-renderizada. Só hidrata quando
// ela é a rota aberta: no fallback do SPA (ex.: /espaco-pet/<pet> sem HTML próprio)
// o navegador recebe o HTML do Início, e hidratá-lo geraria conflito. Nesse caso,
// e no modo de desenvolvimento (#root vazio), renderiza do zero.
const prerenderedPath = container.dataset.prerenderedPath;

if (prerenderedPath && withoutTrailingSlash(prerenderedPath) === withoutTrailingSlash(window.location.pathname)) {
  hydrateRoot(container, app);
} else {
  container.replaceChildren();
  createRoot(container).render(app);
}
