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
 * @param {import('react').ReactNode} [props.children] Complemento mostrado depois do texto
 *   padrão (ex.: no cadastro, "nada é lido" e o aviso sobre dados pessoais).
 */
export default function ExampleFormNotice({ id, children }) {
  return (
    <div id={id} className="example-form-notice" role="note">
      <ExampleBadge label="Formulário de exemplo" />
      <p className="example-form-notice__text">{EXAMPLE_FORM_NOTICE_TEXT}</p>
      {children && <div className="example-form-notice__extra">{children}</div>}
    </div>
  );
}

/**
 * Região viva (role="status") que anuncia a leitores de tela o resultado do
 * "envio" de exemplo. Fica sempre no DOM, vazia, para que a troca de texto seja anunciada.
 *
 * Uso na página:
 * ```jsx
 * const { status } = await submitExemplo();
 * setStatus(status);
 * setAttempt((n) => n + 1);
 * // ...
 * <ExampleSubmitStatus status={status} attempt={attempt} />
 * ```
 * Quando a validação falhar, a página deve chamar `setStatus(null)` para limpar a mensagem.
 *
 * @param {object} props
 * @param {string|null} [props.status] Status devolvido pelo serviço; vazio ou desconhecido não mostra nada.
 * @param {number} [props.attempt] Contador de envios que a página incrementa a cada envio:
 *   recria o texto para que o leitor de tela anuncie de novo, mesmo com a mesma mensagem.
 * @param {string} [props.message] Mensagem própria (ex.: "Achei esse pet"); tem prioridade sobre o status.
 */
export function ExampleSubmitStatus({ status, attempt, message }) {
  const text = message || SUBMIT_STATUS_MESSAGES[status] || '';
  return (
    <p role="status" className="example-submit-status" data-empty={text ? undefined : ''}>
      {text && <span key={attempt}>{text}</span>}
    </p>
  );
}
