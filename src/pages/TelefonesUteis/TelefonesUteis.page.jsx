import { useEffect, useState } from 'react';
import usePageTitle from '../../hooks/usePageTitle.js';
import { getTelefones } from '../../services/index.js';
import PhoneItem from './PhoneItem.jsx';
import './TelefonesUteis.css';

export const path = '/telefones-uteis';

/** Agrupa por categoria, mantendo a ordem em que os dados chegam. */
function groupByCategory(telefones) {
  const groups = new Map();
  for (const telefone of telefones) {
    if (!groups.has(telefone.categoria)) groups.set(telefone.categoria, []);
    groups.get(telefone.categoria).push(telefone);
  }
  return [...groups];
}

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export default function TelefonesUteis({ title, documentTitle }) {
  usePageTitle(documentTitle);
  // null enquanto carrega; na Entrega 2 o serviço passa a chamar a API.
  const [telefones, setTelefones] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getTelefones().then(
      (lista) => active && setTelefones(lista),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <article className="telefones">
      <h1 tabIndex={-1}>{title}</h1>
      <p>
        Códigos nacionais e serviços de Tijucas/SC, com a fonte consultada e a data de verificação.
      </p>

      {failed && <p role="alert">Não foi possível carregar os telefones. Recarregue a página.</p>}
      {!failed && !telefones && <p role="status">Carregando telefones…</p>}

      {telefones &&
        groupByCategory(telefones).map(([categoria, itens]) => (
          <section key={categoria} aria-labelledby={`telefones-${categoria}`}>
            <h2 id={`telefones-${categoria}`}>{capitalize(categoria)}</h2>
            <ul className="phone-list">
              {itens.map((telefone) => (
                <PhoneItem key={telefone.numero} {...telefone} />
              ))}
            </ul>
          </section>
        ))}
    </article>
  );
}
