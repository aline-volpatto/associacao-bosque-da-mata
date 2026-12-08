import { parseDayKey } from '../../lib/calendar.js';

const dataFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' });

/** "2026-12-13" vira "domingo, 13 de dezembro de 2026", sem depender do fuso. */
export function formatData(data) {
  return dataFormatter.format(parseDayKey(data));
}

/** "10:00" vira "10h"; "09:30" vira "9h30". */
export function formatHora(hora) {
  const [horas, minutos] = hora.split(':');
  return `${Number(horas)}h${minutos === '00' ? '' : minutos}`;
}
