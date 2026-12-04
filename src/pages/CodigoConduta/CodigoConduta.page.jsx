import { Link } from 'react-router-dom';
import usePageTitle from '../../hooks/usePageTitle.js';

export const path = '/codigo-de-conduta';

// Página "em breve": o código de conduta ainda não foi fornecido pela associação.
// Nenhuma regra deve ser escrita aqui até a responsável enviar o texto oficial.
export default function CodigoConduta({ title, documentTitle }) {
  usePageTitle(documentTitle);

  return (
    <>
      <h1 tabIndex={-1}>{title}</h1>
      <p>Em breve. O código de conduta da associação será publicado nesta página.</p>
      <p>
        <Link to="/">Voltar para o início</Link>
      </p>
    </>
  );
}
