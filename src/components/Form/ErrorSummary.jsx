import { useEffect, useId, useRef } from 'react';
import './Form.css';

function focusField(event, fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  // Leva o foco ao campo (o âncora sozinho só rola a página) sem mudar a URL.
  event.preventDefault();
  field.scrollIntoView?.({ block: 'center' });
  field.focus();
}

/**
 * Sumário de erros mostrado no topo do formulário após um envio inválido.
 * Recebe `errors`: [{ fieldId, message }] e recebe o foco quando os erros aparecem.
 * Para focar de novo a cada novo envio inválido, quem usa passa `key={contadorDeEnvios}`.
 */
export default function ErrorSummary({ errors = [], title = 'Corrija os campos abaixo para continuar' }) {
  const boxRef = useRef(null);
  const titleId = useId();
  const hasErrors = errors.length > 0;

  useEffect(() => {
    if (hasErrors) boxRef.current?.focus();
  }, [hasErrors]);

  if (!hasErrors) return null;

  return (
    <div ref={boxRef} className="error-summary" tabIndex={-1} role="group" aria-labelledby={titleId}>
      <h2 id={titleId} className="error-summary__title">
        {title}
      </h2>
      <ul className="error-summary__list">
        {errors.map(({ fieldId, message }) => (
          <li key={fieldId}>
            <a href={`#${fieldId}`} onClick={(event) => focusField(event, fieldId)}>
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
