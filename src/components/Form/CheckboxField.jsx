import { FieldLabel, FieldMessages } from './FieldMessages.jsx';
import { fieldAriaProps } from './fieldIds.js';
import './Form.css';

/** Caixa de seleção única (ex.: "Quero ser voluntário"), com dica e erro acessíveis. */
export default function CheckboxField({ id, label, checked, onChange, hint, error, required = false, ...rest }) {
  return (
    <div className="form-field form-field--checkbox">
      <div className="form-field__checkbox-row">
        <input
          type="checkbox"
          id={id}
          name={id}
          className="form-field__checkbox"
          checked={checked}
          onChange={onChange}
          {...fieldAriaProps(id, { hint, error, required })}
          {...rest}
        />
        <FieldLabel htmlFor={id} required={required} className="form-field__label form-field__label--inline">
          {label}
        </FieldLabel>
      </div>
      <FieldMessages fieldId={id} hint={hint} error={error} />
    </div>
  );
}
