import { useId, useRef, useState } from 'react';
import PresencaForm from './PresencaForm.jsx';

/** Botão que abre e fecha o formulário de presença de um evento. Ao fechar, nada é guardado. */
export default function ConfirmarPresenca({ slug, titulo, headingId }) {
  const [aberto, setAberto] = useState(false);
  const painelId = useId();
  const botao = useRef(null);

  // O botão "Fechar" some junto com o formulário: o foco volta para quem o abriu.
  function fechar() {
    setAberto(false);
    botao.current?.focus();
  }

  return (
    <div className="presenca">
      <button
        ref={botao}
        type="button"
        className="presenca__botao"
        aria-expanded={aberto}
        aria-controls={painelId}
        aria-describedby={headingId}
        onClick={() => setAberto((valor) => !valor)}
      >
        Confirmar presença
      </button>
      <div id={painelId} hidden={!aberto}>
        {aberto && <PresencaForm slug={slug} titulo={titulo} onClose={fechar} />}
      </div>
    </div>
  );
}
