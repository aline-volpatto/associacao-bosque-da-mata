import { Link } from 'react-router-dom';
import { WEEKDAYS, isSameDay, toDayKey } from '../../lib/calendar.js';
import { MARKERS, eventoPath } from './markers.js';
import MonthDates from './MonthDates.jsx';

// Um mês como tabela (legenda com mês e ano, colunas de domingo a sábado) e a lista das datas.
// `today` é null antes de o navegador assumir (pré-renderização): nenhum dia marcado.
// `dias` é o mapa "AAAA-MM-DD" → { eventos, feriados }.
export default function MonthTable({ year, month, name, weeks, today, dias }) {
  const label = `${name} de ${year}`;
  const marksOf = (day) => dias.get(toDayKey(new Date(year, month, day)));
  const entries = weeks
    .flat()
    .filter((day) => day !== null && marksOf(day))
    .map((day) => ({ day, ...marksOf(day) }));

  return (
    <div className="calendar-card">
      <table className="calendar-month">
        <caption className="calendar-month__caption">{label}</caption>
        <thead>
          <tr>
            {WEEKDAYS.map(({ short, long }) => (
              <th key={long} scope="col" className="calendar-month__weekday">
                <span aria-hidden="true">{short}</span>
                <span className="sr-only">{long}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.find(Boolean)}>
              {week.map((day, index) => (
                <DayCell
                  key={day ?? `vazio-${index}`}
                  day={day}
                  isToday={day !== null && today !== null && isSameDay(year, month, day, today)}
                  marks={day === null ? undefined : marksOf(day)}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <MonthDates label={label} entries={entries} />
    </div>
  );
}

function DayCell({ day, isToday, marks }) {
  if (day === null) return <td className="calendar-month__day calendar-month__day--empty" />;

  const eventos = marks?.eventos ?? [];
  const feriados = marks?.feriados ?? [];
  const className = [
    'calendar-month__day',
    feriados.length > 0 && 'calendar-month__day--holiday',
    eventos.length > 0 && 'calendar-month__day--event',
    isToday && 'calendar-month__day--today',
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {day}
      {/* O aria-current="date" já anuncia "hoje" aos leitores de tela; o rótulo é só visual. */}
      {isToday && (
        <span className="calendar-month__label" aria-hidden="true">
          hoje
        </span>
      )}
      {feriados.length > 0 && (
        <DayMark
          marker={MARKERS.holiday}
          description={`, feriado: ${feriados.map(({ nome }) => nome).join(', ')}`}
        />
      )}
      {eventos.length > 0 && (
        <DayMark
          marker={MARKERS.event}
          description={`, evento: ${eventos.map(({ titulo }) => titulo).join(', ')}`}
        />
      )}
    </>
  );

  return (
    <td className={className} aria-current={isToday ? 'date' : undefined}>
      {/* Mais de um evento no dia: o dia leva ao primeiro; a lista do mês tem o link de cada um. */}
      {eventos.length > 0 ? (
        <Link className="calendar-month__link" to={eventoPath(eventos[0].slug)}>
          {content}
        </Link>
      ) : (
        content
      )}
    </td>
  );
}

// Marca visível curta; a descrição completa vai para os leitores de tela.
function DayMark({ marker, description }) {
  return (
    <>
      <span className="calendar-month__label" aria-hidden="true">
        {marker}
      </span>
      <span className="sr-only">{description}</span>
    </>
  );
}
