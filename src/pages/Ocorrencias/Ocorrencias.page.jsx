import { useState } from 'react';
import { Link } from 'react-router-dom';
import ExampleFormNotice, { ExampleSubmitStatus } from '../../components/ExampleFormNotice/ExampleFormNotice.jsx';
import ErrorSummary from '../../components/Form/ErrorSummary.jsx';
import FileField from '../../components/Form/FileField.jsx';
import FormField from '../../components/Form/FormField.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { useZodForm } from '../../hooks/useZodForm.js';
import { acceptAttribute, PHOTO_RULES } from '../../lib/validation/files.js';
import { ASSUNTOS, ocorrenciaSchema, PRIORIDADES } from '../../lib/validation/schemas.js';
import { submitExemplo } from '../../services/index.js';
import './Ocorrencias.css';

export const path = '/ocorrencias';

const SENT_MESSAGE =
  'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado.';

const NOTICE_ID = 'ocorrencia-aviso';
const SUBMIT_NOTE_ID = 'ocorrencia-aviso-envio';

// Ordem dos campos na tela (a do desenho), usada também no resumo de erros.
const FIELD_ORDER = ['relato', 'assunto', 'prioridade', 'endereco', 'referencia', 'fotos'];
const INITIAL_VALUES = { relato: '', assunto: '', prioridade: '', endereco: '', referencia: '', fotos: [] };

const byScreenOrder = (a, b) => FIELD_ORDER.indexOf(a.field) - FIELD_ORDER.indexOf(b.field);

export default function Ocorrencias({ title, documentTitle }) {
  usePageTitle(documentTitle);
  const { values, errors, errorList, submitCount, setValue, handleChange, handleSubmit } = useZodForm(
    ocorrenciaSchema,
    INITIAL_VALUES,
  );
  const [result, setResult] = useState({ status: null, attempt: 0 });

  // Os dados validados não são repassados: nada é enviado nem guardado.
  async function showExampleResult() {
    const { status } = await submitExemplo();
    setResult((current) => ({ status, attempt: current.attempt + 1 }));
  }

  function onSubmit(event) {
    const valid = handleSubmit(showExampleResult)(event);
    if (!valid) setResult((current) => ({ ...current, status: null }));
  }

  const fieldProps = (id) => ({ id, value: values[id], error: errors[id], onChange: handleChange });

  return (
    <div className="ocorrencias">
      <h1 tabIndex={-1}>{title}</h1>

      <div className="ocorrencias__emergency" role="note">
        <p>
          <strong>Em emergência, ligue 190 (Polícia), 192 (SAMU) ou 193 (Bombeiros).</strong>
        </p>
        <p>
          <Link to="/telefones-uteis">Ver telefones úteis</Link>
        </p>
      </div>

      <ExampleFormNotice id={NOTICE_ID} />

      {/* method="dialog": fora de um <dialog>, o envio nativo não faz nada. Assim, um clique antes
          de o JavaScript carregar não coloca os dados no endereço da página. */}
      <form
        method="dialog"
        noValidate
        autoComplete="off"
        aria-label="Registrar ocorrência"
        aria-describedby={NOTICE_ID}
        onSubmit={onSubmit}
      >
        <ErrorSummary errors={[...errorList].sort(byScreenOrder)} submitCount={submitCount} />

        <FormField
          {...fieldProps('relato')}
          as="textarea"
          label="Relato"
          hint="De 10 a 2000 caracteres."
          placeholder="Digite aqui o relato da sua ocorrência..."
          required
        />
        <FormField {...fieldProps('assunto')} as="select" label="Assunto" options={ASSUNTOS} required />
        <FormField {...fieldProps('prioridade')} as="select" label="Prioridade" options={PRIORIDADES} required />
        <FormField {...fieldProps('endereco')} label="Endereço da ocorrência" placeholder="Rua ..." required />
        <FormField {...fieldProps('referencia')} label="Referência (opcional)" placeholder="perto do..." />
        {/* Das fotos só se conferem nome, tipo e tamanho: não são lidas, enviadas nem guardadas. */}
        <FileField
          id="fotos"
          label="Anexar fotos (opcional)"
          buttonLabel="Escolher fotos"
          multiple
          accept={acceptAttribute(PHOTO_RULES)}
          files={values.fotos}
          onChange={(files) => setValue('fotos', files)}
          error={errors.fotos}
          hint="Até 3 fotos JPEG, PNG ou WebP, de até 5 MB cada. Elas não são abertas nem enviadas."
        />

        <p id={SUBMIT_NOTE_ID} className="ocorrencias__submit-note">
          Exemplo: esta ocorrência não será enviada a ninguém.
        </p>
        <button type="submit" className="ocorrencias__submit" aria-describedby={SUBMIT_NOTE_ID}>
          ENVIAR
        </button>
        <ExampleSubmitStatus
          attempt={result.attempt}
          message={result.status === 'indisponivel' ? SENT_MESSAGE : undefined}
        />
      </form>
    </div>
  );
}
