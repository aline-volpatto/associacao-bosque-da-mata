import { useEffect, useId, useRef } from 'react';
import './Form.css';

function focusField(event, fieldId) {
  // Sempre evita a navegação pelo âncora: a URL não muda e o roteador não é acionado.
  event.preventDefault();
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.scrollIntoView?.({ block: 'center' });
  field.focus();
}

/**
 * Sumário de erros mostrado no topo do formulário após um envio inválido.
 *
 * - `errors`: [{ field, message }], o formato do `errorList` do `useZodForm` (AB-014).
 *   `fieldId` também é aceito no lugar de `field`. O valor é o id do elemento a focar.
 *   Se não houver elemento com esse id (ex.: `_form`, erro do formulário inteiro),
 *   a mensagem aparece sem link. A checagem é feita ao desenhar o sumário, que só aparece
 *   depois de um envio, quando os campos já estão na página.
 * - `submitCount`: número de envios. O sumário recebe o foco só quando esse número muda
 *   e há erros, nunca enquanto a pessoa digita (WCAG 3.2.2).
 */
export default function ErrorSummary({ errors = [], submitCount = 0, title = 'Corrija os campos abaixo para continuar' }) {
  const boxRef = useRef(null);
  const titleId = useId();
  const hasErrors = errors.length > 0;
  // Último envio já tratado: o foco vai ao sumário uma vez por envio, nunca durante a digitação.
  const handledSubmit = useRef(submitCount);

  useEffect(() => {
    if (handledSubmit.current === submitCount) return;
    handledSubmit.current = submitCount;
    if (hasErrors) boxRef.current?.focus();
  }, [submitCount, hasErrors]);

  if (!hasErrors) return null;

  return (
    <div ref={boxRef} className="error-summary" tabIndex={-1} role="group" aria-labelledby={titleId}>
      <h2 id={titleId} className="error-summary__title">
        {title}
      </h2>
      <ul className="error-summary__list">
        {errors.map(({ field, fieldId, message }) => {
          const target = field ?? fieldId;
          const hasTarget = typeof document !== 'undefined' && document.getElementById(target);
          return (
            <li key={`${target}-${message}`}>
              {hasTarget ? (
                <a href={`#${target}`} onClick={(event) => focusField(event, target)}>
                  {message}
                </a>
              ) : (
                <span className="error-summary__text">{message}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
