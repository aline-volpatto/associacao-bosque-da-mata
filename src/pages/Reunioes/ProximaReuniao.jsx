import ExampleBadge from '../../components/ExampleBadge/ExampleBadge.jsx';
import { formatData, formatHora } from '../Eventos/formatEvento.js';

export default function ProximaReuniao({ reuniao }) {
  const { data, hora, pautas, exemplo } = reuniao;

  return (
    <div className="reunioes__card">
      {exemplo && (
        <>
          <ExampleBadge />
          <p className="reunioes__aviso">
            Esta reunião é fictícia: a data, o horário e as pautas servem só para mostrar como a
            página vai funcionar. Não há reunião marcada para esse dia.
          </p>
        </>
      )}

      <dl className="reunioes__dados">
        <dt>Data</dt>
        <dd>
          <time dateTime={data}>{formatData(data)}</time>
        </dd>
        <dt>Horário</dt>
        <dd>{formatHora(hora)}</dd>
      </dl>

      <h3 className="reunioes__subtitulo">Pautas</h3>
      <ul className="reunioes__pautas">
        {pautas.map(({ titulo, explicacao }) => (
          <li key={titulo}>
            <h4 className="reunioes__pauta">{titulo}</h4>
            <p>{explicacao}</p>
          </li>
        ))}
      </ul>

      <p className="reunioes__link">
        O link da reunião ficará disponível aqui 30 minutos antes do horário marcado.
        {exemplo && ' Como esta é uma reunião de exemplo, não haverá link.'}
      </p>
    </div>
  );
}
