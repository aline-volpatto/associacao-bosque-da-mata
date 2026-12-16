import { Link } from 'react-router-dom';
import { FieldMessages, LabelText } from '../Form/FieldMessages.jsx';
import { fieldAriaProps } from '../Form/fieldIds.js';
import '../Form/Form.css';

export const ACEITE_POLITICA_ID = 'aceitePolitica';
const HINT = 'O link abre a política em nova aba, sem perder o que você já preencheu.';

/**
 * Caixa de aceite obrigatório da política de privacidade (AB-080).
 * O `id` e o `name` são `aceitePolitica`, a chave do esquema (aceitePoliticaField), para o
 * resumo de erros apontar o campo. A validação fica no esquema do formulário (zod).
 */
export default function AceitePolitica({ checked, onChange, error }) {
  return (
    <div className="form-field form-field--checkbox">
      <div className="form-field__checkbox-row">
        <input
          type="checkbox"
          id={ACEITE_POLITICA_ID}
          name={ACEITE_POLITICA_ID}
          className="form-field__checkbox"
          checked={checked}
          onChange={onChange}
          {...fieldAriaProps(ACEITE_POLITICA_ID, { hint: HINT, error, required: true })}
        />
        <label htmlFor={ACEITE_POLITICA_ID} className="form-field__label form-field__label--inline">
          <LabelText required>
            Li e aceito a{' '}
            <Link to="/privacidade" target="_blank" rel="noopener noreferrer">
              política de privacidade
            </Link>
          </LabelText>
        </label>
      </div>
      <FieldMessages fieldId={ACEITE_POLITICA_ID} hint={HINT} error={error} />
    </div>
  );
}
