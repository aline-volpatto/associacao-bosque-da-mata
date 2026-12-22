import { useEffect, useState } from 'react';
import { FIRST_YEAR, LAST_YEAR } from '../../lib/calendar.js';
import { getEventos, getFeriados } from '../../services/index.js';

const ANOS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, index) => FIRST_YEAR + index);

/** Agrupa por dia ("AAAA-MM-DD"): { eventos, feriados }. */
function agruparPorDia(eventos, feriados) {
  const dias = new Map();
  const dia = (data) => {
    if (!dias.has(data)) dias.set(data, { eventos: [], feriados: [] });
    return dias.get(data);
  };
  eventos.forEach((evento) => dia(evento.data).eventos.push(evento));
  feriados.forEach((feriado) => dia(feriado.data).feriados.push(feriado));
  return dias;
}

/**
 * Eventos (a mesma fonte da página Eventos) e feriados dos anos do calendário, por dia.
 * `dias` fica vazio enquanto carrega, também na pré-renderização.
 */
export default function useDatas() {
  const [estado, setEstado] = useState({ dias: new Map(), carregando: true, failed: false });

  useEffect(() => {
    let active = true;
    Promise.all([getEventos(), ...ANOS.map((ano) => getFeriados(ano))]).then(
      ([eventos, ...feriados]) => {
        if (!active) return;
        setEstado({
          dias: agruparPorDia(eventos, feriados.flat()),
          carregando: false,
          failed: false,
        });
      },
      () => active && setEstado({ dias: new Map(), carregando: false, failed: true }),
    );
    return () => {
      active = false;
    };
  }, []);

  return estado;
}
