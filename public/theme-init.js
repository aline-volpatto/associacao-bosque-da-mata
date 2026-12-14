// Aplica o tema antes da página aparecer (evita "piscar" claro → escuro).
// Arquivo externo porque a CSP bloqueia scripts inline.
// O tema padrão é sempre o claro, em qualquer tela: a preferência de tema do sistema
// (prefers-color-scheme) é ignorada de propósito (AB-059). Só a escolha salva pelo botão muda isso.
(function () {
  var theme;
  try {
    theme = localStorage.getItem('tema');
  } catch {
    theme = null;
  }
  if (theme !== 'claro' && theme !== 'escuro') {
    theme = 'claro';
  }
  document.documentElement.dataset.theme = theme;
})();
