import { useState } from 'react';
import { FieldLabel, FieldMessages } from './FieldMessages.jsx';
import { fieldAriaProps } from './fieldIds.js';
import './Form.css';
import './PasswordField.css';

const EyeIcon = () => (
  <svg className="password-field__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg className="password-field__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M9.9 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2.4 3.3M6.6 6.6C3.6 8.5 2 12 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
  </svg>
);

/**
 * Campo de senha com o botão de olho para mostrar e esconder. A senha começa escondida e a
 * escolha vale só enquanto a página está aberta: nada é guardado.
 * Controlado como o FormField; as demais props vão direto para o input.
 *
 * autoComplete "off" e sem corretor: a senha de exemplo não deve ser oferecida para salvar
 * nem passar por corretor ortográfico quando estiver visível.
 */
export default function PasswordField({ id, label, hint, error, required = false, ...inputProps }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="form-field">
      <FieldLabel htmlFor={id} required={required}>
        {label}
      </FieldLabel>
      <FieldMessages fieldId={id} hint={hint} error={error} />
      <div className="password-field">
        <input
          id={id}
          name={id}
          className={`form-field__control password-field__control${
            error ? ' form-field__control--invalid' : ''
          }`}
          {...fieldAriaProps(id, { hint, error, required })}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...inputProps}
          type={visible ? 'text' : 'password'}
        />
        {/* O nome do botão diz o que o clique faz e muda junto: por isso, sem aria-pressed. */}
        <button
          type="button"
          className="password-field__toggle"
          aria-label={visible ? 'Esconder senha' : 'Mostrar senha'}
          aria-controls={id}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </div>
  );
}
