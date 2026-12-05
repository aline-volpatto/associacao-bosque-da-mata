// Ids derivados do id do campo: a dica e o erro ficam ligados ao campo por aria-describedby.
export const hintId = (fieldId) => `${fieldId}-dica`;
export const errorId = (fieldId) => `${fieldId}-erro`;

/** Atributos ARIA comuns a todo campo: descrição (dica + erro), estado de erro e obrigatoriedade. */
export function fieldAriaProps(fieldId, { hint, error, required }) {
  const describedBy = [hint && hintId(fieldId), error && errorId(fieldId)].filter(Boolean).join(' ');

  return {
    'aria-describedby': describedBy || undefined,
    'aria-invalid': error ? true : undefined,
    // aria-required em vez de `required`: o formulário valida sozinho, sem o balão nativo do navegador.
    'aria-required': required ? true : undefined,
  };
}
