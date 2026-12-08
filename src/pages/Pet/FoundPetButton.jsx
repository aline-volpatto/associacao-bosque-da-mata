import { useState } from 'react';

const NOTICE = 'Exemplo: na versão final, isto avisará o tutor pela plataforma. Nenhum aviso foi enviado.';

/** "Achei esse pet". Na Entrega 1 só mostra o aviso de exemplo: nada é enviado nem guardado. */
export default function FoundPetButton() {
  const [clicked, setClicked] = useState(false);

  return (
    <div className="pet__found">
      <button type="button" className="pet__found-button" onClick={() => setClicked(true)}>
        Achei esse pet
      </button>
      {/* A região existe antes do clique, para o leitor de tela anunciar o texto que entra. */}
      <p className="pet__found-notice" role="status" aria-live="polite">
        {clicked ? NOTICE : ''}
      </p>
    </div>
  );
}
