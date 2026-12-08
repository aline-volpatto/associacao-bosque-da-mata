import { useEffect, useState } from 'react';
import usePageTitle from '../../hooks/usePageTitle.js';
import { toDayKey } from '../../lib/calendar.js';
import { getReunioes } from '../../services/index.js';
import useToday from '../Calendario/useToday.js';
import { formatData } from '../Eventos/formatEvento.js';
import ProximaReuniao from './ProximaReuniao.jsx';
import './Reunioes.css';

export const path = '/reunioes-e-atas';

export default function Reunioes({ title, documentTitle }) {
  usePageTitle(documentTitle);
  // null enquanto carrega: é também o que sai na pré-renderização.
  const [reunioes, setReunioes] = useState(null);
  const [falhou, setFalhou] = useState(false);
  const today = useToday();
  // No próprio dia a reunião ainda aparece; depois dele, deixa de ser a "próxima".
  const proxima = reunioes?.proxima;
  const marcada = proxima && (!today || proxima.data >= toDayKey(today)) ? proxima : null;

  useEffect(() => {
    let ativo = true;
    getReunioes().then(
      (dados) => ativo && setReunioes(dados),
      () => ativo && setFalhou(true),
    );
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <div className="reunioes">
      <h1 tabIndex={-1}>{title}</h1>

      {falhou && (
        <p role="alert">Não foi possível carregar as reuniões. Tente novamente mais tarde.</p>
      )}
      {!falhou && !reunioes && <p role="status">Carregando reuniões…</p>}

      {reunioes && (
        <>
          <section aria-labelledby="proxima-reuniao">
            <h2 id="proxima-reuniao">Próxima reunião</h2>
            {marcada ? (
              <ProximaReuniao reuniao={marcada} />
            ) : (
              <p>Ainda não há reunião marcada.</p>
            )}
          </section>

          <section aria-labelledby="reunioes-anteriores">
            <h2 id="reunioes-anteriores">Reuniões anteriores</h2>
            <p>Aqui vão ficar a gravação (Meet) e a ata de cada reunião.</p>
            {reunioes.anteriores.length === 0 ? (
              <p>Ainda não há reuniões registradas.</p>
            ) : (
              <ul className="reunioes__anteriores">
                {reunioes.anteriores.map(({ slug, data }) => (
                  <li key={slug} className="reunioes__card">
                    <h3 className="reunioes__subtitulo">Reunião de {formatData(data)}</h3>
                    <p>Gravação (Meet): em breve.</p>
                    <p>Ata: em breve.</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
