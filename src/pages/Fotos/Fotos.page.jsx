import { useEffect, useState } from 'react';
import usePageTitle from '../../hooks/usePageTitle.js';
import { getEventos } from '../../services/index.js';
import './Fotos.css';

export const path = '/fotos';

// Na Entrega 1 não há fotos nem álbuns: cada evento aparece como um link inativo.
// A busca por evento e a página do álbum ficam para quando houver fotos.
export default function Fotos({ title, documentTitle }) {
  usePageTitle(documentTitle);
  // null enquanto carrega, também na pré-renderização (o serviço é assíncrono).
  const [eventos, setEventos] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getEventos().then(
      (lista) => active && setEventos(lista),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <h1 tabIndex={-1}>{title}</h1>
      <p id="fotos-aviso">As fotos estarão disponíveis após o evento.</p>

      {failed && <p role="alert">Não foi possível carregar os eventos. Tente novamente mais tarde.</p>}
      {!failed && eventos === null && <p role="status">Carregando eventos…</p>}

      {eventos !== null && (
        <ul className="fotos__lista">
          {eventos.map(({ slug, titulo }) => (
            <li key={slug}>
              {/* Link inativo: sem href não navega; o papel e o aria-disabled o anunciam como indisponível.
                  O tabIndex deixa quem usa teclado chegar até ele e ouvir a explicação. */}
              <a
                className="fotos__link"
                role="link"
                tabIndex={0}
                aria-disabled="true"
                aria-describedby="fotos-aviso"
              >
                {titulo}
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
