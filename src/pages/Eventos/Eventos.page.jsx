import { useEffect, useState } from 'react';
import usePageTitle from '../../hooks/usePageTitle.js';
import { toDayKey } from '../../lib/calendar.js';
import { getEventos } from '../../services/index.js';
import useToday from '../Calendario/useToday.js';
import EventoCard from './EventoCard.jsx';
import useEventoAnchor from './useEventoAnchor.js';
import './Eventos.css';

export const path = '/eventos';

export default function Eventos({ title, documentTitle }) {
  usePageTitle(documentTitle);
  // null enquanto carrega, também na pré-renderização (o serviço é assíncrono).
  const [eventos, setEventos] = useState(null);
  const [failed, setFailed] = useState(false);
  // null na pré-renderização e na hidratação (ver useToday).
  const hoje = useToday();
  const diaDeHoje = hoje && toDayKey(hoje);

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

  // A âncora só existe depois que os dados chegam: o hook age de novo quando a lista muda.
  useEventoAnchor(eventos ?? []);

  return (
    <div className="eventos">
      <h1 tabIndex={-1}>{title}</h1>
      {failed && <p role="alert">Não foi possível carregar os eventos. Tente novamente mais tarde.</p>}
      {!failed && eventos === null && <p role="status">Carregando eventos…</p>}
      {eventos?.map((evento) => (
        // A presença vale até o próprio dia do evento; no dia seguinte o botão some e entra o selo.
        // Sem a data de hoje (pré-renderização), não há botão nem selo.
        <EventoCard
          key={evento.slug}
          evento={evento}
          aceitaPresenca={diaDeHoje !== null && diaDeHoje <= evento.data}
          realizado={diaDeHoje !== null && diaDeHoje > evento.data}
        />
      ))}
    </div>
  );
}
