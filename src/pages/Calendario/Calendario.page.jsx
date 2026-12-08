import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import usePageTitle from '../../hooks/usePageTitle.js';
import { FIRST_YEAR, LAST_YEAR, initialYear, parseYearParam, yearMonths } from '../../lib/calendar.js';
import Legend from './Legend.jsx';
import MonthTable from './MonthTable.jsx';
import useDatas from './useDatas.js';
import useToday from './useToday.js';
import './Calendario.css';

export const path = '/calendario';

const YEAR_PARAM = 'ano';

export default function Calendario({ title, documentTitle }) {
  usePageTitle(documentTitle);
  const [searchParams, setSearchParams] = useSearchParams();
  const today = useToday();
  const { dias, carregando, falhou } = useDatas();
  const year = parseYearParam(searchParams.get(YEAR_PARAM)) ?? initialYear(today);

  const previousRef = useRef(null);
  const nextRef = useRef(null);
  // Botão que deve receber o foco depois da troca de ano (o clicado pode ficar desabilitado).
  const pendingFocusRef = useRef(null);

  useEffect(() => {
    pendingFocusRef.current?.current?.focus();
    pendingFocusRef.current = null;
  }, [year]);

  function goToYear(nextYear) {
    if (nextYear <= FIRST_YEAR) pendingFocusRef.current = nextRef;
    else if (nextYear >= LAST_YEAR) pendingFocusRef.current = previousRef;
    setSearchParams({ [YEAR_PARAM]: String(nextYear) });
  }

  return (
    <>
      <h1 tabIndex={-1}>{title}</h1>

      <nav className="calendar-nav" aria-label="Escolher o ano">
        <h2 className="calendar-nav__year" aria-live="polite">
          {year}
        </h2>
        <button
          ref={previousRef}
          type="button"
          className="calendar-nav__button calendar-nav__button--previous"
          onClick={() => goToYear(year - 1)}
          disabled={year <= FIRST_YEAR}
        >
          <span aria-hidden="true">‹ </span>Ano anterior
        </button>
        <button
          ref={nextRef}
          type="button"
          className="calendar-nav__button calendar-nav__button--next"
          onClick={() => goToYear(year + 1)}
          disabled={year >= LAST_YEAR}
        >
          Próximo ano<span aria-hidden="true"> ›</span>
        </button>
      </nav>

      <Legend />
      {carregando && <p role="status">Carregando feriados e eventos…</p>}
      {falhou && (
        <p role="alert">
          Não foi possível carregar os feriados e eventos. Tente novamente mais tarde.
        </p>
      )}

      <div className="calendar__months">
        {yearMonths(year).map(({ month, name, weeks }) => (
          <MonthTable
            key={month}
            year={year}
            month={month}
            name={name}
            weeks={weeks}
            today={today}
            dias={dias}
          />
        ))}
      </div>
    </>
  );
}
