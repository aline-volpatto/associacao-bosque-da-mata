import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import ExampleFormNotice, {
  ExampleSubmitStatus,
} from '../../components/ExampleFormNotice/ExampleFormNotice.jsx';
import ErrorSummary from '../../components/Form/ErrorSummary.jsx';
import FormField from '../../components/Form/FormField.jsx';
import PasswordField from '../../components/Form/PasswordField.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { useZodForm } from '../../hooks/useZodForm.js';
import { loginSchema } from '../../lib/validation/schemas.js';
import { submitExemplo } from '../../services/index.js';
import './Login.css';

export const path = '/area-do-morador';

const SENT_MESSAGE =
  'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado.';
const NOTICE_ID = 'login-aviso';

// Falso na pré-renderização e na hidratação, verdadeiro depois. Antes de o React assumir a
// página, o botão fica desativado: assim nem o clique nem o Enter fazem o envio nativo do
// formulário, que colocaria e-mail e senha no endereço.
const subscribe = () => () => {};
const useIsReady = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

// Tela 2 do desenho, sem autenticação: nada é enviado nem guardado.
export default function Login({ title, documentTitle }) {
  usePageTitle(documentTitle);
  const form = useZodForm(loginSchema, { email: '', senha: '' });
  const [sent, setSent] = useState({ status: null, attempt: 0 });
  const ready = useIsReady();

  const send = form.handleSubmit(async () => {
    const { status } = await submitExemplo();
    setSent(({ attempt }) => ({ status, attempt: attempt + 1 }));
  });

  function handleSubmit(event) {
    if (!send(event)) setSent(({ attempt }) => ({ status: null, attempt }));
  }

  return (
    <div className="login">
      <h1 tabIndex={-1}>{title}</h1>
      <ExampleFormNotice id={NOTICE_ID}>
        <p>Não use uma senha real: esta tela ainda não funciona.</p>
      </ExampleFormNotice>

      {/* method="dialog": fora de um <dialog>, o envio nativo não faz nada. Assim e-mail e senha
          nunca vão para o endereço da página. */}
      <form
        method="dialog"
        noValidate
        aria-label="Entrar"
        aria-describedby={NOTICE_ID}
        onSubmit={handleSubmit}
      >
        <ErrorSummary errors={form.errorList} submitCount={form.submitCount} />
        <FormField
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          required
          value={form.values.email}
          onChange={form.handleChange}
          error={form.errors.email}
        />
        <PasswordField
          id="senha"
          label="Senha"
          required
          value={form.values.senha}
          onChange={form.handleChange}
          error={form.errors.senha}
        />
        <button type="submit" className="login__submit" disabled={!ready}>
          Entrar
        </button>
        <ExampleSubmitStatus message={sent.status ? SENT_MESSAGE : ''} attempt={sent.attempt} />
      </form>

      <p className="login__signup">
        <Link to="/cadastro">É morador e ainda não faz parte? cadastre-se</Link>
      </p>
    </div>
  );
}
