import { useRef } from 'react';
import { FieldMessages, LabelText } from './FieldMessages.jsx';
import { fieldAriaProps } from './fieldIds.js';
import { formatFileSize } from './formatFileSize.js';
import './Form.css';

const fileKey = (file) => `${file.name}-${file.size}-${file.lastModified}`;

function countMessage(count) {
  if (count === 0) return 'Nenhum arquivo escolhido.';
  return count === 1 ? '1 arquivo escolhido.' : `${count} arquivos escolhidos.`;
}

/**
 * Escolha de arquivos. Controlado: recebe `files` (lista de File) e chama `onChange(novaLista)`.
 * Só usa metadados (nome e tamanho): nenhum arquivo é lido, enviado ou pré-visualizado.
 * Os limites (tipo, tamanho, quantidade) são validados por quem usa o campo e descritos em `hint`.
 *
 * O input nativo fica visualmente escondido (continua focável pelo teclado e lido pelo leitor
 * de tela); no lugar aparece um botão que é parte do rótulo. O texto dele é "Escolher arquivo(s)"
 * ou o que vier em `buttonLabel`.
 *
 * Uso com o `useZodForm` (AB-014):
 *   <FileField id="fotos" label="Anexar fotos" multiple accept="image/jpeg,image/png,image/webp"
 *     files={values.fotos} onChange={(arquivos) => setValue('fotos', arquivos)}
 *     error={errors.fotos} hint="Até 3 fotos JPEG, PNG ou WebP, de até 5 MB cada." />
 */
export default function FileField({
  id,
  label,
  files = [],
  onChange,
  accept,
  multiple = false,
  hint,
  error,
  required = false,
  buttonLabel = multiple ? 'Escolher arquivos' : 'Escolher arquivo',
}) {
  const inputRef = useRef(null);

  function handleSelect(event) {
    const chosen = Array.from(event.target.files ?? []);
    // Limpa o input para que a lista abaixo seja a única fonte e o mesmo arquivo possa ser escolhido de novo.
    event.target.value = '';
    if (chosen.length === 0) return;

    if (!multiple) {
      onChange(chosen.slice(0, 1));
      return;
    }
    const known = new Set(files.map(fileKey));
    onChange([...files, ...chosen.filter((file) => !known.has(fileKey(file)))]);
  }

  function handleRemove(fileToRemove) {
    onChange(files.filter((file) => file !== fileToRemove));
    // O botão clicado some da tela: o foco volta para o campo, sem se perder no topo da página.
    inputRef.current?.focus();
  }

  const listId = `${id}-lista`;

  return (
    <div className="form-field form-field--file">
      <label htmlFor={id} className="form-field__file-label">
        <span className="form-field__label">
          <LabelText required={required}>{label}</LabelText>
        </span>
        {/* Só visual: o nome acessível do campo é o rótulo acima. */}
        <span
          className={`form-field__file-button${error ? ' form-field__file-button--invalid' : ''}`}
          aria-hidden="true"
        >
          {buttonLabel}
        </span>
      </label>
      <FieldMessages fieldId={id} hint={hint} error={error} />
      <input
        ref={inputRef}
        type="file"
        id={id}
        name={id}
        className="form-field__file sr-only"
        accept={accept}
        multiple={multiple}
        onChange={handleSelect}
        {...fieldAriaProps(id, { hint, error, required })}
      />
      <p id={listId} className="form-field__file-count" role="status">
        {countMessage(files.length)}
      </p>
      {files.length > 0 && (
        <ul className="form-field__file-list" aria-labelledby={listId}>
          {files.map((file) => (
            <li key={fileKey(file)} className="form-field__file-item">
              <span className="form-field__file-name">{file.name}</span>
              <span className="form-field__file-size">{formatFileSize(file.size)}</span>
              <button type="button" className="form-field__file-remove" onClick={() => handleRemove(file)}>
                Remover <span className="sr-only">{file.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
