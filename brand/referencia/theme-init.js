// Aplica o tema salvo antes da página aparecer (evita "piscar" claro → escuro).
// Arquivo externo porque a CSP bloqueia scripts inline.
(function () {
  var theme;
  try {
    theme = localStorage.getItem('tema');
  } catch {
    theme = null;
  }
  if (theme !== 'claro' && theme !== 'escuro') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }
  document.documentElement.dataset.theme = theme;
})();
