import { useState, useSyncExternalStore } from 'react';
import ExampleFormNotice, { ExampleSubmitStatus } from '../../components/ExampleFormNotice/ExampleFormNotice.jsx';
import CheckboxGroup from '../../components/Form/CheckboxGroup.jsx';
import ErrorSummary from '../../components/Form/ErrorSummary.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { useZodForm } from '../../hooks/useZodForm.js';
import {
  AREAS_INTERESSE,
  DIAS_DISPONIVEIS,
  TURNOS_DISPONIVEIS,
  facaParteSchema,
} from '../../lib/validation/schemas.js';
import { submitExemplo } from '../../services/index.js';
import { facaParteTexto } from './texto.js';
import './FacaParte.css';

export const path = '/faca-parte';

const NOTICE_ID = 'faca-parte-aviso';
const INITIAL_VALUES = { areas: [], dias: [], turnos: [] };

// A ordem segue a do esquema, para o resumo de erros acompanhar a tela.
const GROUPS = [
  { id: 'areas', legend: 'Áreas de interesse', options: AREAS_INTERESSE },
  { id: 'dias', legend: 'Dias disponíveis', options: DIAS_DISPONIVEIS },
  { id: 'turnos', legend: 'Turnos disponíveis', options: TURNOS_DISPONIVEIS },
];

// false no HTML pré-renderizado e durante a hidratação; true depois que o React assume a página.
const subscribeNothing = () => () => {};
function useHydrated() {
  return useSyncExternalStore(subscribeNothing, () => true, () => false);
}

export default function FacaParte({ title, documentTitle }) {
  usePageTitle(documentTitle);
  const hydrated = useHydrated();
  const { values, errors, errorList, submitCount, setValue, handleSubmit } = useZodForm(
    facaParteSchema,
    INITIAL_VALUES,
  );
  const [status, setStatus] = useState(null);
  const [attempt, setAttempt] = useState(0);

  // Formulário de exemplo: as respostas não são passadas adiante.
  async function sendExample() {
    const result = await submitExemplo();
    setStatus(result.status);
    setAttempt((count) => count + 1);
  }

  const submit = handleSubmit(sendExample);

  function onSubmit(event) {
    if (!submit(event)) setStatus(null);
  }

  return (
    <article className="faca-parte">
      <h1 tabIndex={-1}>{title}</h1>
      {facaParteTexto.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <ExampleFormNotice id={NOTICE_ID} />
      {/* Sem envio nativo antes de o JavaScript assumir: o botão sai desativado no HTML e,
          com method="dialog" fora de um <dialog>, o navegador não leva dados a lugar nenhum. */}
      <form method="dialog" noValidate aria-label="Quero ser voluntário" aria-describedby={NOTICE_ID} onSubmit={onSubmit}>
        <ErrorSummary errors={errorList} submitCount={submitCount} />
        {GROUPS.map(({ id, legend, options }) => (
          <CheckboxGroup
            key={id}
            id={id}
            legend={legend}
            options={options}
            value={values[id]}
            onChange={(list) => setValue(id, list)}
            error={errors[id]}
            required
          />
        ))}
        <button type="submit" className="faca-parte__submit" disabled={!hydrated}>
          Enviar
        </button>
        <ExampleSubmitStatus
          attempt={attempt}
          message={status === 'indisponivel' ? facaParteTexto.envioExemplo : ''}
        />
      </form>
    </article>
  );
}
