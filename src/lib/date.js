// "Hoje" injetável: as páginas usam getToday() e os testes fixam a data com setClock().
let clock = () => new Date();

/** Data e hora atuais (ou a data fixada em teste). */
export function getToday() {
  return new Date(clock());
}

/** Troca o relógio (use só em testes). Sem argumento, volta ao relógio real. */
export function setClock(fn = () => new Date()) {
  clock = fn;
}
