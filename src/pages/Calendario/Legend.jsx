import { MARKERS } from './markers.js';

/** Explica as marcas dos dias: texto e contorno, para não depender só da cor. */
export default function Legend() {
  return (
    <ul className="calendar-legend" aria-label="Legenda do calendário">
      <li>
        <span className="calendar-legend__mark calendar-legend__mark--holiday" aria-hidden="true">
          {MARKERS.holiday}
        </span>
        Feriado (contorno tracejado)
      </li>
      <li>
        <span className="calendar-legend__mark calendar-legend__mark--event" aria-hidden="true">
          {MARKERS.event}
        </span>
        Evento (contorno contínuo): toque no dia para ver os detalhes
      </li>
    </ul>
  );
}
