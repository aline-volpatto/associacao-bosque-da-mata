import { Link, useNavigate } from 'react-router-dom';
import './BackLink.css';

// O BrowserRouter numera as entradas do histórico (history.state.idx): acima de zero, a
// entrada anterior é do próprio site. O location.key não serve: um "replace" na primeira
// entrada (ex.: a busca dos Serviços) troca a key sem criar para onde voltar.
const hasPreviousPage = () => window.history.state?.idx > 0;

const opensElsewhere = (event) =>
  event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;

/**
 * Seta "Voltar": volta à página anterior do site ou, para quem abriu o endereço direto,
 * leva ao Início. É um link para o Início, igual na pré-renderização e no navegador; o
 * histórico só é consultado no clique.
 */
export default function BackLink() {
  const navigate = useNavigate();

  function handleClick(event) {
    if (opensElsewhere(event) || !hasPreviousPage()) return;
    event.preventDefault();
    // O segundo clique de um clique duplo voltaria duas páginas e poderia sair do site.
    if (event.detail > 1) return;
    navigate(-1);
  }

  return (
    <Link className="back-link" to="/" onClick={handleClick}>
      <svg className="back-link__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
      Voltar
    </Link>
  );
}
