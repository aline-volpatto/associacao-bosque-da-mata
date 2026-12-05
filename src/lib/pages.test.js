import { memo } from 'react';
import Placeholder from '../pages/Placeholder/Placeholder.jsx';
import { buildPageMap, pageFor } from './pages.js';

const Pagina = () => null;
const OutraPagina = () => null;
const routePaths = ['/', '/quem-somos', '/calendario'];

describe('buildPageMap', () => {
  it('mapeia o path de cada página para o seu componente', () => {
    const pages = buildPageMap(
      {
        './pages/Inicio/Inicio.page.jsx': { path: '/', default: Pagina },
        './pages/QuemSomos/QuemSomos.page.jsx': { path: '/quem-somos', default: OutraPagina },
      },
      routePaths,
    );
    expect(pages.get('/')).toBe(Pagina);
    expect(pages.get('/quem-somos')).toBe(OutraPagina);
    expect(pages.size).toBe(2);
  });

  it('aceita nenhuma página', () => {
    expect(buildPageMap({}, routePaths).size).toBe(0);
  });

  it('falha se duas páginas declaram o mesmo path, citando os dois arquivos', () => {
    expect(() =>
      buildPageMap(
        {
          './pages/A/A.page.jsx': { path: '/', default: Pagina },
          './pages/B/B.page.jsx': { path: '/', default: OutraPagina },
        },
        routePaths,
      ),
    ).toThrow('Páginas ./pages/A/A.page.jsx e ./pages/B/B.page.jsx declaram o mesmo path "/".');
  });

  it('falha se uma página declara um path que não existe em routes.js', () => {
    expect(() =>
      buildPageMap({ './pages/A/A.page.jsx': { path: '/inexistente', default: Pagina } }, routePaths),
    ).toThrow('Página ./pages/A/A.page.jsx: o path "/inexistente" não existe em src/routes.js.');
  });

  it('falha se a página não exporta path ou componente', () => {
    const mensagem = 'Página ./pages/A/A.page.jsx: exporte "path" (string) e o componente como default.';
    expect(() => buildPageMap({ './pages/A/A.page.jsx': { default: Pagina } }, routePaths)).toThrow(
      mensagem,
    );
    expect(() => buildPageMap({ './pages/A/A.page.jsx': { path: '/' } }, routePaths)).toThrow(
      mensagem,
    );
  });

  it('não aceita componente embrulhado em React.memo (exporte a função diretamente)', () => {
    expect(() =>
      buildPageMap({ './pages/A/A.page.jsx': { path: '/', default: memo(Pagina) } }, routePaths),
    ).toThrow('exporte "path" (string) e o componente como default.');
  });
});

describe('pageFor', () => {
  const pages = new Map([['/', Pagina]]);

  it('devolve a página declarada para o path', () => {
    expect(pageFor(pages, '/')).toBe(Pagina);
  });

  it('devolve o Placeholder ("Em construção") para rota sem página', () => {
    expect(pageFor(pages, '/calendario')).toBe(Placeholder);
  });
});
