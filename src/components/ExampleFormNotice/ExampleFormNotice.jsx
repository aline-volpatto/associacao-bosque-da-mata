import ExampleBadge from '../ExampleBadge/ExampleBadge.jsx';
import './ExampleFormNotice.css';

const EXAMPLE_FORM_NOTICE_TEXT =
  'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado é enviado nem guardado.';

// Mensagem para cada status devolvido por submitExemplo() (src/services/formularios.js).
const SUBMIT_STATUS_MESSAGES = {
  indisponivel: 'Formulário de exemplo: nada foi enviado. Ele entra em funcionamento em breve.',
};

/**
 * Aviso fixo e visível para o topo de todo formulário de exemplo da Entrega 1.
 * Passe `id` para ligar o aviso ao formulário: `<form aria-describedby={id}>`.
 *
 * @param {object} props
 * @param {string} [props.id] Id do aviso, para uso em `aria-describedby`.
 */
export default function ExampleFormNotice({ id }) {
  return (
    <div id={id} className="example-form-notice" role="note">
      <ExampleBadge label="Formulário de exemplo" />
      <p className="example-form-notice__text">{EXAMPLE_FORM_NOTICE_TEXT}</p>
    </div>
  );
}

/**
 * Região viva (role="status") que anuncia a leitores de tela o resultado do
 * "envio" de exemplo. Fica sempre no DOM, vazia, para que a troca de texto seja anunciada.
 * Uso na página: `const { status } = await submitExemplo(dados); setStatus(status);`
 * e `<ExampleSubmitStatus status={status} />` perto do botão de envio.
 *
 * @param {object} props
 * @param {string|null} [props.status] Status devolvido pelo serviço; vazio ou desconhecido não mostra nada.
 */
export function ExampleSubmitStatus({ status }) {
  const message = SUBMIT_STATUS_MESSAGES[status] ?? '';
  return (
    <p role="status" className="example-submit-status" data-empty={message ? undefined : ''}>
      {message}
    </p>
  );
}
