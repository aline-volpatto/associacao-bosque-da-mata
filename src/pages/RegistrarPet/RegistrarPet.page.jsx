import { useState } from 'react';
import { Link } from 'react-router-dom';
import ExampleFormNotice, { ExampleSubmitStatus } from '../../components/ExampleFormNotice/ExampleFormNotice.jsx';
import ErrorSummary from '../../components/Form/ErrorSummary.jsx';
import FileField from '../../components/Form/FileField.jsx';
import FormField from '../../components/Form/FormField.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { useZodForm } from '../../hooks/useZodForm.js';
import { acceptAttribute, PHOTO_RULES } from '../../lib/validation/files.js';
import { ESPECIES_PET, petSchema, SITUACOES_PET } from '../../lib/validation/schemas.js';
import { submitExemplo } from '../../services/index.js';
import './RegistrarPet.css';

export const path = '/espaco-pet/registrar';

const SENT_MESSAGE =
  'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado.';

const NOTICE_ID = 'pet-aviso';
const SUBMIT_NOTE_ID = 'pet-aviso-envio';

// Ordem dos campos na tela, usada também no resumo de erros.
const FIELD_ORDER = ['situacao', 'especie', 'descricao', 'local', 'fotos'];
const INITIAL_VALUES = { situacao: '', especie: '', descricao: '', local: '', fotos: [] };

const byScreenOrder = (a, b) => FIELD_ORDER.indexOf(a.field) - FIELD_ORDER.indexOf(b.field);

export default function RegistrarPet({ title, documentTitle }) {
  usePageTitle(documentTitle);
  const { values, errors, errorList, submitCount, setValue, handleChange, handleSubmit } = useZodForm(
    petSchema,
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

  // O local só existe para pet perdido: ao trocar a situação, o campo escondido é esvaziado.
  function onSituacaoChange(event) {
    handleChange(event);
    if (event.target.value !== 'perdido') setValue('local', '');
  }

  const fieldProps = (id) => ({ id, value: values[id], error: errors[id], onChange: handleChange });

  return (
    <div className="registrar-pet">
      <h1 tabIndex={-1}>{title}</h1>
      <p>
        <Link className="registrar-pet__back" to="/espaco-pet">
          Voltar ao Espaço Pet
        </Link>
      </p>

      <ExampleFormNotice id={NOTICE_ID}>
        <p>Não escreva nomes, telefones ou endereços. As fotos não são abertas nem enviadas.</p>
      </ExampleFormNotice>

      {/* method="dialog": fora de um <dialog>, o envio nativo não faz nada. Assim, um clique antes
          de o JavaScript carregar não coloca os dados no endereço da página. */}
      <form
        method="dialog"
        noValidate
        autoComplete="off"
        aria-label="Registrar pet"
        aria-describedby={NOTICE_ID}
        onSubmit={onSubmit}
      >
        <ErrorSummary errors={[...errorList].sort(byScreenOrder)} submitCount={submitCount} />

        <FormField
          {...fieldProps('situacao')}
          onChange={onSituacaoChange}
          as="select"
          label="Situação"
          options={SITUACOES_PET}
          required
        />
        <FormField {...fieldProps('especie')} as="select" label="Espécie" options={ESPECIES_PET} required />
        <FormField
          {...fieldProps('descricao')}
          as="textarea"
          label="Descrição"
          hint="De 10 a 1000 caracteres. Conte como é o pet: porte, cor, coleira."
          required
        />
        {/* Escondido, mas sempre na página: o resumo de erros precisa achar o campo para criar o link
            assim que "Perdido" é escolhido. Sem "perdido", o esquema não gera erro para ele. */}
        <div hidden={values.situacao !== 'perdido'}>
          <FormField
            {...fieldProps('local')}
            label="Local onde foi visto"
            hint="Um ponto de referência, sem o endereço exato."
            required
          />
        </div>
        <FileField
          id="fotos"
          label="Fotos (opcional)"
          multiple
          accept={acceptAttribute(PHOTO_RULES)}
          files={values.fotos}
          onChange={(files) => setValue('fotos', files)}
          hint="Até 3 fotos JPEG, PNG ou WebP, de até 5 MB cada."
          error={errors.fotos}
        />

        <p id={SUBMIT_NOTE_ID} className="registrar-pet__submit-note">
          Exemplo: este pet não será registrado.
        </p>
        <button type="submit" className="registrar-pet__submit" aria-describedby={SUBMIT_NOTE_ID}>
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
