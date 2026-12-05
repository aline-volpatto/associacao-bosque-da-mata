import { errorId, hintId } from './fieldIds.js';

/** Texto do rótulo com a indicação de obrigatório em texto (não só por cor ou asterisco). */
export function LabelText({ required, children }) {
  return (
    <>
      {children}
      {required && <> <span className="form-field__required">(obrigatório)</span></>}
    </>
  );
}

/** Rótulo visível ligado ao campo. */
export function FieldLabel({ htmlFor, required, children, className = 'form-field__label' }) {
  return (
    <label htmlFor={htmlFor} className={className}>
      <LabelText required={required}>{children}</LabelText>
    </label>
  );
}

/** Dica e mensagem de erro, com os ids que o campo referencia em aria-describedby. */
export function FieldMessages({ fieldId, hint, error }) {
  return (
    <>
      {hint && (
        <p id={hintId(fieldId)} className="form-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId(fieldId)} className="form-field__error">
          <span className="sr-only">Erro:</span>{' '}
          {error}
        </p>
      )}
    </>
  );
}
