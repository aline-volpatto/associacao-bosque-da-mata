import axe from 'axe-core';

// Regras dos critérios WCAG 2.0, 2.1 e 2.2, níveis A e AA (meta do projeto).
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Regras que dependem de layout e renderização reais, que o jsdom não calcula.
// Contraste de cores é verificado manualmente, nos temas claro e escuro.
const RULES_DISABLED_IN_JSDOM = {
  'color-contrast': { enabled: false },
};

function formatViolation({ id, impact, help, helpUrl, nodes }) {
  const targets = nodes.map(({ target }) => `    - ${target.join(' ')}`).join('\n');
  return `• ${id} (impacto: ${impact ?? 'não informado'}): ${help}\n  ${helpUrl}\n  Elementos:\n${targets}`;
}

export function formatViolations(violations) {
  const plural = violations.length === 1 ? 'violação' : 'violações';
  return [
    `Acessibilidade: ${violations.length} ${plural} encontrada(s) pelo axe.`,
    ...violations.map(formatViolation),
  ].join('\n');
}

// Exceções pontuais precisam de motivo registrado; o `reason` não vai para o axe.
function toAxeRules(rules = {}) {
  return Object.fromEntries(
    Object.entries(rules).map(([id, { reason, ...config }]) => {
      if (config.enabled === false && !reason?.trim()) {
        throw new Error(
          `Acessibilidade: a regra "${id}" foi desligada sem motivo. Informe { enabled: false, reason: '...' }.`,
        );
      }
      return [id, config];
    }),
  );
}

/**
 * Roda o axe-core no elemento e falha se houver violações WCAG 2.x A/AA.
 * Uso: `await expectNoA11yViolations(container)` logo após o `render`.
 * Só `options.rules` é aceito; desligar uma regra exige `reason`:
 * `{ rules: { 'id-da-regra': { enabled: false, reason: '...' } } }`.
 * Resultados "incomplete" (que o axe não consegue decidir) são ignorados.
 */
export async function expectNoA11yViolations(container, { rules } = {}) {
  const { violations } = await axe.run(container, {
    rules: { ...RULES_DISABLED_IN_JSDOM, ...toAxeRules(rules) },
    runOnly: { type: 'tag', values: WCAG_TAGS },
  });

  if (violations.length > 0) {
    throw new Error(formatViolations(violations));
  }
}
