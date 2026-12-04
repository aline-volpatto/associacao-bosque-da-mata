// "Hoje" injetável: as páginas usam getToday() e os testes fixam a data com setClock().
let clock = () => new Date();

/** Data e hora atuais (ou a data fixada em teste). */
export function getToday() {
  return new Date(clock());
}

/** Troca o relógio. Só tem efeito nos testes; sem argumento, volta ao relógio real. */
export function setClock(fn = () => new Date()) {
  if (import.meta.env?.MODE !== 'test') return;
  clock = fn;
}
