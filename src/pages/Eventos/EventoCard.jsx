import ConfirmarPresenca from './ConfirmarPresenca.jsx';
import { formatData, formatHora } from './formatEvento.js';

// O id é a âncora /eventos#<slug>; o tabIndex permite levar o foco até o evento.
export default function EventoCard({ evento, aceitaPresenca, realizado = false }) {
  const { slug, titulo, data, hora, local, detalhes } = evento;
  const headingId = `${slug}-titulo`;

  return (
    <article id={slug} className="evento" aria-labelledby={headingId} tabIndex={-1}>
      <h2 id={headingId} className="evento__titulo">
        {titulo}
      </h2>
      {realizado && <p className="evento__selo">Evento realizado</p>}

      <dl className="evento__dados">
        <dt>Quando</dt>
        <dd>
          <time dateTime={`${data}T${hora}`}>{`${formatData(data)}, às ${formatHora(hora)}`}</time>
        </dd>
        <dt>Onde</dt>
        <dd>{local}</dd>
      </dl>

      <h3 className="evento__subtitulo">O que levar</h3>
      <ul className="evento__detalhes">
        {detalhes.map((detalhe) => (
          <li key={detalhe}>{detalhe}</li>
        ))}
      </ul>

      <p className="evento__fotos">As fotos estarão disponíveis após o evento.</p>

      {aceitaPresenca && <ConfirmarPresenca slug={slug} titulo={titulo} headingId={headingId} />}
    </article>
  );
}
