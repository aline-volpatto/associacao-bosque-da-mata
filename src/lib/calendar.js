// Funções puras do calendário anual (AB-018). Sem React e sem "hoje" implícito:
// quem chama passa a data (a página usa getToday() de src/lib/date.js).

/** Anos que o calendário mostra (decisão D4 do planejamento). */
export const FIRST_YEAR = 2026;
export const LAST_YEAR = 2027;

const LOCALE = 'pt-BR';
const DAYS_PER_WEEK = 7;

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Datas de referência ao meio-dia, para nenhum fuso horário trocar o dia.
const monthFormatter = new Intl.DateTimeFormat(LOCALE, { month: 'long' });
const weekdayFormatter = new Intl.DateTimeFormat(LOCALE, { weekday: 'long' });

/** "Janeiro" … "Dezembro". */
export const MONTH_NAMES = Array.from({ length: 12 }, (_, month) =>
  capitalize(monthFormatter.format(new Date(2026, month, 1, 12))),
);

/**
 * Dias da semana a partir do domingo: { short: 'Seg', long: 'Segunda-feira' }.
 * 04/01/2026 é um domingo.
 */
export const WEEKDAYS = Array.from({ length: DAYS_PER_WEEK }, (_, index) => {
  const long = capitalize(weekdayFormatter.format(new Date(2026, 0, 4 + index, 12)));
  return { short: long.slice(0, 3), long };
});

/** Leva qualquer ano para dentro do intervalo do calendário. */
export function clampYear(year) {
  return Math.min(LAST_YEAR, Math.max(FIRST_YEAR, year));
}

/**
 * Ano em que o calendário abre: o ano de `today`, ou o mais próximo do intervalo.
 * Sem data (pré-renderização, antes de o navegador assumir), abre no primeiro ano.
 */
export function initialYear(today) {
  return today ? clampYear(today.getFullYear()) : FIRST_YEAR;
}

/** Data local como texto "AAAA-MM-DD" (valor estável, comparável com ===). */
export function toDayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Inverso de toDayKey: "AAAA-MM-DD" vira a data local, à meia-noite. */
export function parseDayKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Lê o ?ano= da URL. Devolve o ano só se for exatamente um ano do intervalo; senão, null. */
export function parseYearParam(value) {
  if (typeof value !== 'string' || !/^\d{4}$/.test(value)) return null;
  const year = Number(value);
  return year >= FIRST_YEAR && year <= LAST_YEAR ? year : null;
}

/**
 * Semanas do mês, de domingo a sábado. Cada semana tem 7 posições:
 * o número do dia ou null nas posições fora do mês.
 */
export function monthWeeks(year, month) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % DAYS_PER_WEEK !== 0) cells.push(null);

  const weeks = [];
  for (let start = 0; start < cells.length; start += DAYS_PER_WEEK) {
    weeks.push(cells.slice(start, start + DAYS_PER_WEEK));
  }
  return weeks;
}

/** Os 12 meses do ano: { month, name, weeks }, com month de 0 (janeiro) a 11. */
export function yearMonths(year) {
  return MONTH_NAMES.map((name, month) => ({ month, name, weeks: monthWeeks(year, month) }));
}

/** true se o dia (ano, mês 0–11, dia) é a mesma data local de `date`. */
export function isSameDay(year, month, day, date) {
  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day;
}
