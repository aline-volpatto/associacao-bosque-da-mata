import { useSyncExternalStore } from 'react';
import { getToday } from '../../lib/date.js';
import { parseDayKey, toDayKey } from '../../lib/calendar.js';

// "Hoje" só existe no navegador. Na pré-renderização (e durante a hidratação) o valor é null:
// assim o HTML gerado no dia do build é igual ao primeiro render do cliente, e o dia de hoje
// aparece logo em seguida, sem erro de hidratação.
// O snapshot é um texto "AAAA-MM-DD": estável entre chamadas, como o useSyncExternalStore exige.
const subscribe = () => () => {};
const getSnapshot = () => toDayKey(getToday());
const getServerSnapshot = () => null;

/** Data de hoje (Date à meia-noite local) no navegador; null no servidor e na hidratação. */
export default function useToday() {
  const key = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return key ? parseDayKey(key) : null;
}
