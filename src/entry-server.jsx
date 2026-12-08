import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';
import { petName } from './pages/Pet/petName.js';
import { documentTitleFor } from './routes.js';
import { getPets as listPets } from './services/index.js';

// O scripts/prerender.mjs lê as rotas, os pets, as categorias de serviços e os
// profissionais por este bundle,
// já resolvidos pelo Vite.
export { documentTitleFor, notFoundRoute, routes } from './routes.js';
export { getCategoriasDeServicos, getProfissionais } from './services/index.js';

// Cada pet leva o próprio <title> para a página pré-renderizada dele.
export async function getPets() {
  const pets = await listPets();
  return pets.map((pet) => ({ ...pet, documentTitle: documentTitleFor(petName(pet)) }));
}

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
