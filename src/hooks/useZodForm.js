import { useCallback, useMemo, useState } from 'react';

const NO_ERRORS = { errors: {}, errorList: [] };

/**
 * Converte o resultado de `safeParse` em erros por campo e na lista ordenada
 * para o resumo de erros (primeira mensagem de cada campo, na ordem do esquema).
 */
export function collectErrors(result) {
  if (result.success) return NO_ERRORS;
  const errors = {};
  const errorList = [];
  for (const issue of result.error.issues) {
    const field = issue.path.length > 0 ? String(issue.path[0]) : '_form';
    if (field in errors) continue;
    errors[field] = issue.message;
    errorList.push({ field, fieldId: field, message: issue.message });
  }
  return { errors, errorList };
}

/** Lê o valor de um campo de formulário conforme o tipo do elemento. */
export function readFieldValue(target, currentValue) {
  if (target.type === 'file') return Array.from(target.files ?? []);
  if (target.type === 'checkbox') {
    // Grupo de caixas (o valor atual é uma lista): marca ou desmarca o item.
    if (Array.isArray(currentValue)) {
      const others = currentValue.filter((item) => item !== target.value);
      return target.checked ? [...others, target.value] : others;
    }
    return target.checked;
  }
  if (target.multiple && target.selectedOptions) {
    return Array.from(target.selectedOptions, (option) => option.value);
  }
  return target.value;
}

/**
 * Estado e validação de um formulário com um esquema zod, sem dependências extras.
 *
 * - `values`: valores atuais; `setValue(name, value)` e `handleChange(event)` os atualizam.
 * - `errors`: primeira mensagem por campo; `errorList`: as mesmas mensagens, em ordem,
 *   como `{ field, fieldId, message }` (`fieldId` = `field`), para o resumo de erros.
 *   Os erros só aparecem depois da primeira tentativa de envio e, a partir daí,
 *   acompanham cada alteração.
 * - `handleSubmit(onValid)`: impede o envio nativo, valida com `safeParse` e só chama
 *   `onValid(dadosValidados, event)` se tudo estiver certo. Devolve `true` ou `false`.
 * - `submitCount`: tentativas de envio.
 *
 * Convenções com os componentes de formulário (AB-015):
 * - o `name` e o `id` de cada campo são iguais à chave do esquema, para que o resumo
 *   possa apontar o campo com erro (`#${fieldId}`);
 * - o foco no resumo de erros é responsabilidade do ErrorSummary, que observa `submitCount`;
 * - o FileField chama `setValue(nome, arquivos)` com a lista de arquivos escolhidos.
 *
 * Nada é enviado nem guardado aqui: o que fazer com os dados é decisão de `onValid`.
 */
export function useZodForm(schema, initialValues = {}) {
  const [initial] = useState(initialValues);
  const [values, setValues] = useState(initial);
  const [submitCount, setSubmitCount] = useState(0);

  const validation = useMemo(
    () => (submitCount > 0 ? collectErrors(schema.safeParse(values)) : NO_ERRORS),
    [schema, values, submitCount],
  );

  const setValue = useCallback((name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
  }, []);

  const handleChange = useCallback((event) => {
    const { target } = event;
    setValues((current) => ({ ...current, [target.name]: readFieldValue(target, current[target.name]) }));
  }, []);

  const handleSubmit = useCallback(
    (onValid) => (event) => {
      event?.preventDefault?.();
      setSubmitCount((count) => count + 1);
      const result = schema.safeParse(values);
      if (result.success) onValid?.(result.data, event);
      return result.success;
    },
    [schema, values],
  );

  const reset = useCallback(() => {
    setValues(initial);
    setSubmitCount(0);
  }, [initial]);

  return {
    values,
    errors: validation.errors,
    errorList: validation.errorList,
    submitCount,
    setValue,
    handleChange,
    handleSubmit,
    reset,
  };
}
