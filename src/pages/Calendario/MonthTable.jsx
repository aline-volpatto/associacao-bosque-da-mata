import { WEEKDAYS, isSameDay } from '../../lib/calendar.js';

// Um mês como tabela: legenda com mês e ano, colunas de domingo a sábado.
export default function MonthTable({ year, month, name, weeks, today }) {
  return (
    <table className="calendar-month">
      <caption className="calendar-month__caption">
        {name} de {year}
      </caption>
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
                isToday={day !== null && isSameDay(year, month, day, today)}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DayCell({ day, isToday }) {
  if (day === null) return <td className="calendar-month__day calendar-month__day--empty" />;

  if (!isToday) return <td className="calendar-month__day">{day}</td>;

  return (
    <td className="calendar-month__day calendar-month__day--today" aria-current="date">
      {day}
      <span className="calendar-month__today-label">hoje</span>
    </td>
  );
}
