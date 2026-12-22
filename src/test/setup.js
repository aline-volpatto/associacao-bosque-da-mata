import '@testing-library/jest-dom/vitest';

// O jsdom não abre <dialog> como modal. Estes substitutos só ligam e desligam o atributo "open";
// o foco preso e o fundo inerte são do navegador e não são testados aqui.
// Alguns arquivos rodam em `node` (sem DOM), por isso a guarda.
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal ??= function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close ??= function close() {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}
