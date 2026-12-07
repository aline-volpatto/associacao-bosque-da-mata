import {
  FIRST_YEAR,
  LAST_YEAR,
  MONTH_NAMES,
  WEEKDAYS,
  clampYear,
  initialYear,
  isSameDay,
  monthWeeks,
  parseDayKey,
  parseYearParam,
  toDayKey,
  yearMonths,
} from './calendar.js';

describe('nomes em português do Brasil', () => {
  it('lista os 12 meses com inicial maiúscula', () => {
    expect(MONTH_NAMES).toEqual([
      'Janeiro',
      'Fevereiro',
      'Março',
      'Abril',
      'Maio',
      'Junho',
      'Julho',
      'Agosto',
      'Setembro',
      'Outubro',
      'Novembro',
      'Dezembro',
    ]);
  });

  it('lista os dias da semana começando no domingo, com abreviação e nome completo', () => {
    expect(WEEKDAYS.map(({ short }) => short)).toEqual([
      'Dom',
      'Seg',
      'Ter',
      'Qua',
      'Qui',
      'Sex',
      'Sáb',
    ]);
    expect(WEEKDAYS[0].long).toBe('Domingo');
    expect(WEEKDAYS[1].long).toBe('Segunda-feira');
    expect(WEEKDAYS[6].long).toBe('Sábado');
  });
});

describe('monthWeeks', () => {
  it('janeiro de 2026 começa numa quinta-feira e tem 31 dias', () => {
    const weeks = monthWeeks(2026, 0);
    expect(weeks[0]).toEqual([null, null, null, null, 1, 2, 3]);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
    expect(weeks.at(-1)).toEqual([25, 26, 27, 28, 29, 30, 31]);
  });

  it('fevereiro tem 28 dias em 2026 e 2027 (nenhum dos dois é bissexto)', () => {
    expect(monthWeeks(2026, 1).flat().filter(Boolean)).toHaveLength(28);
    expect(monthWeeks(2027, 1).flat().filter(Boolean)).toHaveLength(28);
  });

  it('fevereiro de 2026 começa num domingo e cabe em 4 semanas exatas', () => {
    const weeks = monthWeeks(2026, 1);
    expect(weeks).toHaveLength(4);
    expect(weeks[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('completa a última semana com posições vazias', () => {
    // Dezembro de 2026: começa numa terça e termina numa quinta.
    const weeks = monthWeeks(2026, 11);
    expect(weeks[0]).toEqual([null, null, 1, 2, 3, 4, 5]);
    expect(weeks.at(-1)).toEqual([27, 28, 29, 30, 31, null, null]);
  });

  it('janeiro de 2027 começa numa sexta-feira', () => {
    expect(monthWeeks(2027, 0)[0]).toEqual([null, null, null, null, null, 1, 2]);
  });

  it('toda semana tem 7 posições', () => {
    for (const { weeks } of yearMonths(2027)) {
      for (const week of weeks) expect(week).toHaveLength(7);
    }
  });
});

describe('yearMonths', () => {
  it('devolve os 12 meses do ano, somando 365 dias em 2026', () => {
    const months = yearMonths(2026);
    expect(months).toHaveLength(12);
    expect(months[2]).toMatchObject({ month: 2, name: 'Março' });
    const totalDays = months.reduce((sum, { weeks }) => sum + weeks.flat().filter(Boolean).length, 0);
    expect(totalDays).toBe(365);
  });
});

describe('ano inicial e intervalo', () => {
  it('o intervalo é 2026–2027', () => {
    expect([FIRST_YEAR, LAST_YEAR]).toEqual([2026, 2027]);
  });

  it('abre no ano de hoje quando ele está no intervalo', () => {
    expect(initialYear(new Date(2026, 11, 4))).toBe(2026);
    expect(initialYear(new Date(2027, 5, 15))).toBe(2027);
  });

  it('fora do intervalo, abre no ano mais próximo', () => {
    expect(initialYear(new Date(2025, 11, 31))).toBe(2026);
    expect(initialYear(new Date(2030, 0, 1))).toBe(2027);
  });

  it('sem data (pré-renderização), abre no primeiro ano', () => {
    expect(initialYear(null)).toBe(2026);
  });

  it('clampYear limita qualquer ano ao intervalo', () => {
    expect(clampYear(1999)).toBe(2026);
    expect(clampYear(2026)).toBe(2026);
    expect(clampYear(2027)).toBe(2027);
    expect(clampYear(2028)).toBe(2027);
  });
});

describe('parseYearParam', () => {
  it('aceita só os anos do intervalo', () => {
    expect(parseYearParam('2026')).toBe(2026);
    expect(parseYearParam('2027')).toBe(2027);
  });

  it.each([null, undefined, '', '2025', '2028', '20270', ' 2027', '2027abc', '2.027', 'abc', '-2027'])(
    'recusa %j',
    (value) => {
      expect(parseYearParam(value)).toBeNull();
    },
  );
});

describe('isSameDay', () => {
  it('compara ano, mês e dia na data local, ignorando a hora', () => {
    const today = new Date(2026, 11, 13, 23, 59);
    expect(isSameDay(2026, 11, 13, today)).toBe(true);
    expect(isSameDay(2026, 11, 14, today)).toBe(false);
    expect(isSameDay(2027, 11, 13, today)).toBe(false);
    expect(isSameDay(2026, 10, 13, today)).toBe(false);
  });
});

describe('toDayKey e parseDayKey', () => {
  it('representa o dia local como "AAAA-MM-DD" e volta para a mesma data', () => {
    const date = new Date(2027, 0, 5, 23, 30);
    expect(toDayKey(date)).toBe('2027-01-05');
    expect(isSameDay(2027, 0, 5, parseDayKey('2027-01-05'))).toBe(true);
  });
});
