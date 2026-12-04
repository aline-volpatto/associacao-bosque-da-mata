import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import './Layout.css';

// Move o foco para o <h1> da nova página a cada navegação (não na primeira carga),
// para o leitor de tela anunciar a troca de página.
function useFocusHeadingOnNavigate(mainRef) {
  const { pathname } = useLocation();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    mainRef.current?.querySelector('h1')?.focus();
  }, [pathname, mainRef]);
}

export default function Layout() {
  const mainRef = useRef(null);
  useFocusHeadingOnNavigate(mainRef);

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      {/* Cabeçalho e menu: AB-010 e AB-011 */}
      <header className="layout__header" />
      <main id="conteudo" className="layout__main" tabIndex={-1} ref={mainRef}>
        <Outlet />
      </main>
      {/* Rodapé: AB-012 */}
      <footer className="layout__footer" />
    </>
  );
}
