import { useState } from 'react';
import ExampleFormNotice, { ExampleSubmitStatus } from '../../components/ExampleFormNotice/ExampleFormNotice.jsx';
import ErrorSummary from '../../components/Form/ErrorSummary.jsx';
import FormField from '../../components/Form/FormField.jsx';
import { useZodForm } from '../../hooks/useZodForm.js';
import { OBSERVACAO_MAX, PESSOAS_MAX, PESSOAS_MIN, presencaSchema } from '../../lib/validation/schemas.js';
import { submitExemplo } from '../../services/index.js';

const INITIAL_VALUES = { pessoas: '', nomes: '', observacao: '' };

// Ordem dos campos na tela, usada também no resumo de erros.
const FIELD_ORDER = ['pessoas', 'nomes', 'observacao'];
const byScreenOrder = (a, b) => FIELD_ORDER.indexOf(a.field) - FIELD_ORDER.indexOf(b.field);

// Vazios e desabilitados até haver login: nenhum dado de morador é inventado.
const DADOS_DO_MORADOR = [
  { campo: 'nome', label: 'Nome', type: 'text' },
  { campo: 'email', label: 'E-mail', type: 'email' },
  { campo: 'telefone', label: 'Telefone', type: 'tel' },
];

/** Formulário de exemplo: as respostas não são passadas adiante nem guardadas. */
export default function PresencaForm({ slug, titulo, onClose }) {
  const { values, errors, errorList, submitCount, handleChange, handleSubmit } = useZodForm(
    presencaSchema,
    INITIAL_VALUES,
  );
  const [status, setStatus] = useState(null);
  const [attempt, setAttempt] = useState(0);

  // O slug no id evita repetição quando há mais de um formulário aberto;
  // o `name` continua igual à chave do esquema, que é o que o useZodForm lê.
  const idDe = (campo) => `${slug}-${campo}`;
  const noticeId = idDe('aviso');
  const moradorId = idDe('morador');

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
    // Com method="dialog" fora de um <dialog>, o navegador não leva dados a lugar nenhum.
    <form
      className="presenca__form"
      method="dialog"
      noValidate
      aria-label={`Confirmar presença: ${titulo}`}
      aria-describedby={noticeId}
      onSubmit={onSubmit}
    >
      <ExampleFormNotice id={noticeId}>
        <p>Na observação, não escreva nomes, telefones, endereços ou outros dados pessoais.</p>
      </ExampleFormNotice>
      <ErrorSummary
        errors={[...errorList].sort(byScreenOrder).map(({ field, message }) => ({ field: idDe(field), message }))}
        submitCount={submitCount}
      />

      <fieldset className="presenca__morador" aria-describedby={moradorId}>
        <legend>Seus dados</legend>
        <p id={moradorId} className="presenca__explicacao">
          Nome, e-mail e telefone serão preenchidos quando a pessoa estiver logada.
        </p>
        {DADOS_DO_MORADOR.map(({ campo, label, type }) => (
          <FormField key={campo} id={idDe(campo)} name={campo} label={label} type={type} disabled />
        ))}
      </fieldset>

      <FormField
        id={idDe('pessoas')}
        name="pessoas"
        label="Número de pessoas"
        hint={`De ${PESSOAS_MIN} a ${PESSOAS_MAX}, contando com você.`}
        inputMode="numeric"
        autoComplete="off"
        required
        value={values.pessoas}
        onChange={handleChange}
        error={errors.pessoas}
      />
      {/* spellCheck desligado: há corretores de navegador que mandam o texto para fora. */}
      <FormField
        id={idDe('nomes')}
        name="nomes"
        label="Nome de todas as pessoas que irão (inclusive você)"
        as="textarea"
        hint="Escreva um nome por linha, incluindo o seu. A quantidade de nomes deve ser igual ao número de pessoas."
        autoComplete="off"
        spellCheck={false}
        required
        value={values.nomes}
        onChange={handleChange}
        error={errors.nomes}
      />
      <FormField
        id={idDe('observacao')}
        name="observacao"
        label="Observação"
        as="textarea"
        hint={`Opcional, até ${OBSERVACAO_MAX} caracteres.`}
        autoComplete="off"
        value={values.observacao}
        onChange={handleChange}
        error={errors.observacao}
      />

      <div className="presenca__acoes">
        <button type="submit" className="presenca__botao">
          Enviar
        </button>
        <button type="button" className="presenca__botao presenca__botao--secundario" onClick={onClose}>
          Fechar
        </button>
      </div>
      <ExampleSubmitStatus status={status} attempt={attempt} />
    </form>
  );
}
