import { useLayoutEffect, useRef } from 'react';
import { applyPhoneMask } from '../../lib/phone-mask.js';
import FormField from './FormField.jsx';

/**
 * Campo de telefone com máscara "(00) 00000-0000" ou "(00) 0000-0000".
 * Controlado como o FormField: `value` já mascarado e `onChange` recebendo o evento do input,
 * cujo `target.value` chega mascarado. Mantém o cursor no lugar ao editar no meio do número,
 * aceita colar com ou sem pontuação e abre o teclado numérico no celular.
 * Sem `maxLength`: ele cortaria um número colado com pontuação ou "+55".
 */
export default function PhoneField({ value, onChange, ...fieldProps }) {
  const inputRef = useRef(null);
  const pendingCaret = useRef(null);

  // Depois de o React escrever o valor mascarado, devolve o cursor para onde a pessoa estava.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (pendingCaret.current !== null && input && document.activeElement === input) {
      input.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
    pendingCaret.current = null;
  });

  function handleChange(event) {
    const input = event.target;
    const masked = applyPhoneMask(input.value, input.selectionStart, value);
    input.value = masked.value;
    pendingCaret.current = masked.caret;
    onChange(event);
  }

  return (
    <FormField
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      {...fieldProps}
      ref={inputRef}
      value={value}
      onChange={handleChange}
    />
  );
}
