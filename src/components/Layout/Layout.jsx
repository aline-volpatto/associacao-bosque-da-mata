import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import BackLink from '../BackLink/BackLink.jsx';
import Header from '../Header/Header.jsx';
import './Layout.css';
import Footer from '../Footer/Footer.jsx';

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
  const { pathname } = useLocation();

  // Sem seguir a âncora: ela criaria no histórico uma entrada que a seta Voltar não reconhece.
  function skipToContent(event) {
    // Com Ctrl, Cmd ou Shift o link abre em outra aba ou janela: fica com o navegador.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    mainRef.current.scrollIntoView?.();
    mainRef.current.focus();
  }

  return (
    <>
      <a className="skip-link" href="#conteudo" onClick={skipToContent}>
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="layout__main" tabIndex={-1} ref={mainRef}>
        {pathname !== '/' && <BackLink />}
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
