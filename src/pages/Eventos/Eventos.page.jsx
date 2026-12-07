import usePageTitle from '../../hooks/usePageTitle.js';
import { getEventos } from '../../services/index.js';
import EventoCard from './EventoCard.jsx';
import useEventoAnchor from './useEventoAnchor.js';
import './Eventos.css';

export const path = '/eventos';

// Carregados junto com o módulo para o HTML pré-renderizado já trazer os eventos e as âncoras
// (o renderToString não espera efeitos). Na Entrega 2, com a API, rever: este await seguraria
// a abertura do site inteiro.
const eventos = await getEventos();

export default function Eventos({ title, documentTitle }) {
  usePageTitle(documentTitle);
  useEventoAnchor(eventos);

  return (
    <div className="eventos">
      <h1 tabIndex={-1}>{title}</h1>
      {eventos.map((evento) => (
        <EventoCard key={evento.slug} evento={evento} />
      ))}
    </div>
  );
}
