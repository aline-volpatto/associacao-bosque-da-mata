import { FieldLabel, FieldMessages } from './FieldMessages.jsx';
import { fieldAriaProps } from './fieldIds.js';
import './Form.css';

/**
 * Campo de texto, e-mail, telefone, senha, área de texto ou lista de seleção.
 * Controlado: recebe `value`, `onChange` (evento nativo) e a mensagem de `error` já pronta.
 *
 * - `as`: 'input' (padrão), 'textarea' ou 'select'.
 * - `type`: tipo do input ('text', 'email', 'tel', 'password').
 * - `options`: [{ value, label }] quando `as="select"`; `placeholder` vira a opção vazia inicial.
 * Demais props (autoComplete, rows, maxLength, inputMode...) vão direto para o elemento.
 * Senha: sem `autoComplete` explícito, usa 'current-password'. O login e o cadastro usam o
 * PasswordField, que já vem com `autoComplete="off"` e o botão de mostrar e esconder.
 */
export default function FormField({
  id,
  label,
  as = 'input',
  type = 'text',
  hint,
  error,
  required = false,
  options = [],
  placeholder,
  className = '',
  ...controlProps
}) {
  const autoComplete = controlProps.autoComplete ?? (type === 'password' ? 'current-password' : undefined);
  const sharedProps = {
    id,
    name: id,
    className: `form-field__control${error ? ' form-field__control--invalid' : ''}`,
    ...fieldAriaProps(id, { hint, error, required }),
    ...controlProps,
    autoComplete,
  };

  return (
    <div className={`form-field ${className}`.trim()}>
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <FieldMessages fieldId={id} hint={hint} error={error} />
      {renderControl(as, { sharedProps, type, options, placeholder })}
    </div>
  );
}

function renderControl(as, { sharedProps, type, options, placeholder }) {
  if (as === 'textarea') {
    return <textarea rows={5} placeholder={placeholder} {...sharedProps} />;
  }

  if (as === 'select') {
    return (
      <select {...sharedProps}>
        <option value="">{placeholder ?? 'Selecione uma opção'}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  return <input type={type} placeholder={placeholder} {...sharedProps} />;
}
