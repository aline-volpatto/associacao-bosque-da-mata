import { useSearchParams } from 'react-router-dom';
import usePageTitle from '../../hooks/usePageTitle.js';
import { getToday } from '../../lib/date.js';
import { FIRST_YEAR, LAST_YEAR, initialYear, parseYearParam, yearMonths } from '../../lib/calendar.js';
import MonthTable from './MonthTable.jsx';
import './Calendario.css';

export const path = '/calendario';

const YEAR_PARAM = 'ano';

export default function Calendario({ title, documentTitle }) {
  usePageTitle(documentTitle);
  const [searchParams, setSearchParams] = useSearchParams();
  const today = getToday();
  const year = parseYearParam(searchParams.get(YEAR_PARAM)) ?? initialYear(today);

  function goToYear(nextYear) {
    setSearchParams({ [YEAR_PARAM]: String(nextYear) });
  }

  return (
    <>
      <h1 tabIndex={-1}>{title}</h1>

      <nav className="calendar-nav" aria-label="Escolher o ano">
        <button
          type="button"
          className="calendar-nav__button"
          onClick={() => goToYear(year - 1)}
          disabled={year <= FIRST_YEAR}
        >
          <span aria-hidden="true">‹ </span>Ano anterior
        </button>
        <h2 className="calendar-nav__year" aria-live="polite">
          {year}
        </h2>
        <button
          type="button"
          className="calendar-nav__button"
          onClick={() => goToYear(year + 1)}
          disabled={year >= LAST_YEAR}
        >
          Próximo ano<span aria-hidden="true"> ›</span>
        </button>
      </nav>

      <p className="calendar__hint">
        O calendário mostra os anos de {FIRST_YEAR} e {LAST_YEAR}. O dia de hoje aparece com
        contorno e a palavra “hoje”.
      </p>

      <div className="calendar__months">
        {yearMonths(year).map(({ month, name, weeks }) => (
          <MonthTable
            key={month}
            year={year}
            month={month}
            name={name}
            weeks={weeks}
            today={today}
          />
        ))}
      </div>
    </>
  );
}
