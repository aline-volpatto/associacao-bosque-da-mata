import { useEffect, useState } from 'react';
import ExampleBadge from '../../components/ExampleBadge/ExampleBadge.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { getParceiros } from '../../services/index.js';
import './Parceiros.css';

export const path = '/parceiros';

export default function Parceiros({ title, documentTitle }) {
  usePageTitle(documentTitle);
  // null enquanto carrega: é também o que sai na pré-renderização.
  const [parceiros, setParceiros] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getParceiros().then(
      (lista) => active && setParceiros(lista),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <h1 tabIndex={-1}>{title}</h1>
      <p className="parceiros__intro">
        Espaço dedicado aos parceiros do bairro. Os parceiros marcados como exemplo são fictícios e
        servem só para mostrar como a página vai funcionar.
      </p>

      {failed && <p role="alert">Não foi possível carregar os parceiros. Tente novamente.</p>}
      {!failed && !parceiros && <p role="status">Carregando parceiros…</p>}
      {parceiros && (
        <ul className="parceiros__list">
          {parceiros.map(({ slug, nome, descricao, exemplo }) => (
            <li key={slug} className="parceiros__card">
              {exemplo && <ExampleBadge />}
              <h2 className="parceiros__name">{nome}</h2>
              <p className="parceiros__description">{descricao}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
