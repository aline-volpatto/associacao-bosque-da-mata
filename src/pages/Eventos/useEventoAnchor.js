import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Leva a tela e o foco até o evento citado em /eventos#<slug>. Só aceita slugs da lista.
 * O adiamento é necessário: o Layout foca o <h1> a cada troca de página, num efeito que roda
 * depois deste; sem esperar, o foco no evento seria desfeito.
 */
export default function useEventoAnchor(eventos) {
  // A key muda a cada navegação: repetir o mesmo link leva ao evento de novo.
  const { hash, key } = useLocation();

  useEffect(() => {
    const evento = eventos.find(({ slug }) => hash === `#${slug}`);
    if (!evento) return undefined;

    const timer = setTimeout(() => {
      const destino = document.getElementById(evento.slug);
      destino?.focus({ preventScroll: true });
      destino?.scrollIntoView?.({ block: 'start' });
    });
    return () => clearTimeout(timer);
  }, [eventos, hash, key]);
}
