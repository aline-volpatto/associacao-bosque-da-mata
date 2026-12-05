import { FieldMessages, LabelText } from './FieldMessages.jsx';
import { errorId, hintId } from './fieldIds.js';
import './Form.css';

/**
 * Grupo de caixas de seleção com várias respostas (ex.: áreas de interesse e disponibilidade
 * no Faça parte). Controlado: `value` é a lista dos valores marcados e `onChange(novaLista)`.
 *
 * - `options`: [{ value, label }].
 * - Dica e erro ficam ligados ao fieldset por aria-describedby; a legenda é o nome do grupo.
 * - O primeiro item recebe o próprio `id`, então o link `#id` do ErrorSummary leva o foco a ele.
 *
 * Uso com o `useZodForm` (AB-014):
 *   <CheckboxGroup id="areas" legend="Áreas de interesse" options={AREAS}
 *     value={values.areas} onChange={(lista) => setValue('areas', lista)} error={errors.areas} />
 */
export default function CheckboxGroup({ id, legend, options, value = [], onChange, hint, error, required = false }) {
  const describedBy = [hint && hintId(id), error && errorId(id)].filter(Boolean).join(' ') || undefined;

  function toggle(optionValue, checked) {
    const next = checked ? [...value, optionValue] : value.filter((item) => item !== optionValue);
    // Mantém a ordem das opções, independentemente da ordem dos cliques.
    onChange(options.map((option) => option.value).filter((item) => next.includes(item)));
  }

  return (
    <fieldset
      className={`form-group${error ? ' form-group--invalid' : ''}`}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
    >
      <legend className="form-group__legend">
        <LabelText required={required}>{legend}</LabelText>
      </legend>
      <FieldMessages fieldId={id} hint={hint} error={error} />
      <ul className="form-group__options">
        {options.map((option, index) => {
          const optionId = index === 0 ? id : `${id}-${option.value}`;
          return (
            <li key={option.value} className="form-field__checkbox-row">
              <input
                type="checkbox"
                id={optionId}
                name={id}
                value={option.value}
                className="form-field__checkbox"
                checked={value.includes(option.value)}
                onChange={(event) => toggle(option.value, event.target.checked)}
              />
              <label htmlFor={optionId} className="form-field__label form-field__label--inline">
                {option.label}
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
