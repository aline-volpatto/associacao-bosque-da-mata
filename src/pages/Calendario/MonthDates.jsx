import { Link } from 'react-router-dom';
import { eventoPath } from './markers.js';

/** Lista dos eventos (com link) e feriados (sem link) de um mês, em ordem de dia. */
export default function MonthDates({ label, entries }) {
  if (entries.length === 0) return null;

  return (
    <ul className="calendar-dates" aria-label={`Datas de ${label}`}>
      {entries.flatMap(({ day, eventos, feriados }) => [
        ...eventos.map(({ slug, titulo }) => (
          <li key={slug}>
            <span className="calendar-dates__day">Dia {day}:</span> evento{' '}
            <Link className="calendar-dates__link" to={eventoPath(slug)}>
              {titulo}
            </Link>
          </li>
        )),
        ...feriados.map(({ nome, esfera }) => (
          <li key={`${day}-${nome}`}>
            <span className="calendar-dates__day">Dia {day}:</span> {nome} (feriado {esfera})
          </li>
        )),
      ])}
    </ul>
  );
}
