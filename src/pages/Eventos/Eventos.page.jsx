import { useEffect, useState } from 'react';
import usePageTitle from '../../hooks/usePageTitle.js';
import { getEventos } from '../../services/index.js';
import EventoCard from './EventoCard.jsx';
import useEventoAnchor from './useEventoAnchor.js';
import './Eventos.css';

export const path = '/eventos';

export default function Eventos({ title, documentTitle }) {
  usePageTitle(documentTitle);
  // null enquanto carrega, também na pré-renderização (o serviço é assíncrono).
  const [eventos, setEventos] = useState(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    let ativo = true;
    getEventos().then(
      (lista) => ativo && setEventos(lista),
      () => ativo && setFalhou(true),
    );
    return () => {
      ativo = false;
    };
  }, []);

  // A âncora só existe depois que os dados chegam: o hook age de novo quando a lista muda.
  useEventoAnchor(eventos ?? []);

  return (
    <div className="eventos">
      <h1 tabIndex={-1}>{title}</h1>
      {falhou && <p role="alert">Não foi possível carregar os eventos. Tente novamente mais tarde.</p>}
      {!falhou && eventos === null && <p role="status">Carregando eventos…</p>}
      {eventos?.map((evento) => (
        <EventoCard key={evento.slug} evento={evento} />
      ))}
    </div>
  );
}
