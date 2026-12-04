import { eventos } from '../data/eventos.js';

const copy = (value) => structuredClone(value);

/** Todos os eventos, do mais próximo ao mais distante. */
export async function getEventos() {
  return copy(eventos).sort((a, b) => `${a.data}T${a.hora}`.localeCompare(`${b.data}T${b.hora}`));
}

/** Um evento pelo slug, ou null se não existir. */
export async function getEvento(slug) {
  const evento = eventos.find((item) => item.slug === slug);
  return evento ? copy(evento) : null;
}
