import { useState, useSyncExternalStore } from 'react';
import ExampleFormNotice, {
  ExampleSubmitStatus,
} from '../../components/ExampleFormNotice/ExampleFormNotice.jsx';
import AceitePolitica from '../../components/AceitePolitica/AceitePolitica.jsx';
import CheckboxField from '../../components/Form/CheckboxField.jsx';
import ErrorSummary from '../../components/Form/ErrorSummary.jsx';
import FileField from '../../components/Form/FileField.jsx';
import FormField from '../../components/Form/FormField.jsx';
import PasswordField from '../../components/Form/PasswordField.jsx';
import PhoneField from '../../components/Form/PhoneField.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { useZodForm } from '../../hooks/useZodForm.js';
import { acceptAttribute, COMPROVANTE_RULES } from '../../lib/validation/files.js';
import { PASSWORD_RULE } from '../../lib/validation/rules.js';
import { cadastroSchema } from '../../lib/validation/schemas.js';
import { submitExemplo } from '../../services/index.js';
import './Cadastro.css';

export const path = '/cadastro';

const SENT_MESSAGE =
  'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado.';
const NOTICE_ID = 'cadastro-aviso';

// Campos aprovados (D12); qualquer outro depende da responsável.
const INITIAL_VALUES = {
  nome: '',
  email: '',
  telefone: '',
  cpf: '',
  senha: '',
  comprovante: [],
  voluntario: false,
  aceitePolitica: false,
};

// Falso na pré-renderização e na hidratação, verdadeiro depois. Antes de o React assumir a
// página, o botão fica desativado: assim nem o clique nem o Enter fazem o envio nativo do
// formulário, que colocaria os dados digitados no endereço.
const subscribe = () => () => {};
const useIsReady = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

// Cadastro de exemplo: os valores ficam só na memória da página. Nada é enviado nem guardado,
// e do comprovante só se conferem nome, tipo e tamanho.
export default function Cadastro({ title, documentTitle }) {
  usePageTitle(documentTitle);
  const form = useZodForm(cadastroSchema, INITIAL_VALUES);
  const [sent, setSent] = useState({ status: null, attempt: 0 });
  const ready = useIsReady();

  // Os dados validados não são repassados: o serviço de exemplo não recebe nada.
  const send = form.handleSubmit(async () => {
    const { status } = await submitExemplo();
    setSent(({ attempt }) => ({ status, attempt: attempt + 1 }));
  });

  function handleSubmit(event) {
    if (!send(event)) setSent(({ attempt }) => ({ status: null, attempt }));
  }

  const textField = (id) => ({
    id,
    required: true,
    value: form.values[id],
    onChange: form.handleChange,
    error: form.errors[id],
  });

  return (
    <div className="cadastro">
      <h1 tabIndex={-1}>{title}</h1>
      <ExampleFormNotice id={NOTICE_ID}>
        <p>
          Nada é lido, enviado ou guardado. O arquivo escolhido não é aberto: só o nome, o tipo e o
          tamanho são conferidos, no seu próprio aparelho.
        </p>
        <p>Para testar, não use dados pessoais nem uma senha real.</p>
      </ExampleFormNotice>

      {/* method="dialog": fora de um <dialog>, o envio nativo não faz nada. Assim os dados
          digitados nunca vão para o endereço da página. */}
      <form
        method="dialog"
        noValidate
        aria-label="Cadastro de morador"
        aria-describedby={NOTICE_ID}
        onSubmit={handleSubmit}
      >
        <ErrorSummary errors={form.errorList} submitCount={form.submitCount} />
        <FormField {...textField('nome')} label="Nome" autoComplete="name" />
        <FormField {...textField('email')} label="E-mail" type="email" autoComplete="email" />
        <PhoneField
          {...textField('telefone')}
          label="Telefone"
          hint="Só números, com DDD e sem o +55. A máscara é automática."
        />
        <FormField
          {...textField('cpf')}
          label="CPF"
          inputMode="numeric"
          autoComplete="off"
          hint="11 números, com ou sem pontos e traço."
        />
        <PasswordField {...textField('senha')} label="Senha" hint={PASSWORD_RULE} />
        <FileField
          id="comprovante"
          label="Comprovante de residência"
          required
          accept={acceptAttribute(COMPROVANTE_RULES)}
          files={form.values.comprovante}
          onChange={(files) => form.setValue('comprovante', files)}
          error={form.errors.comprovante}
          hint="1 arquivo: foto (JPEG, PNG ou WebP) ou PDF, de até 5 MB."
        />
        <CheckboxField
          id="voluntario"
          label="Quero ser voluntário"
          checked={form.values.voluntario}
          onChange={form.handleChange}
        />
        <AceitePolitica
          checked={form.values.aceitePolitica}
          onChange={form.handleChange}
          error={form.errors.aceitePolitica}
        />
        <button type="submit" className="cadastro__submit" disabled={!ready}>
          Cadastrar
        </button>
        <ExampleSubmitStatus message={sent.status ? SENT_MESSAGE : ''} attempt={sent.attempt} />
      </form>
    </div>
  );
}
