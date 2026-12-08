import ExampleBadge from '../../components/ExampleBadge/ExampleBadge.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { grupos } from './grupos.js';
import './GruposWhatsapp.css';

export const path = '/grupos-de-whatsapp';

export default function GruposWhatsapp({ title, documentTitle }) {
  usePageTitle(documentTitle);

  return (
    <>
      <h1 tabIndex={-1}>{title}</h1>
      <p>Esta página é um exemplo: os links dos grupos estarão disponíveis em breve.</p>
      <ul className="grupos">
        {grupos.map(({ id, nome }) => {
          const nameId = `grupo-${id}`;
          const noteId = `${nameId}-aviso`;
          return (
            <li key={id} className="grupos__card">
              <ExampleBadge />
              <h2 id={nameId} className="grupos__name">
                {nome}
              </h2>
              {/* aria-disabled mantém o botão alcançável pelo teclado, e o aviso é lido junto. */}
              <button
                type="button"
                className="grupos__button"
                aria-disabled="true"
                aria-describedby={`${nameId} ${noteId}`}
              >
                Entrar no grupo
              </button>
              <p id={noteId} className="grupos__note">
                Link disponível em breve
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
