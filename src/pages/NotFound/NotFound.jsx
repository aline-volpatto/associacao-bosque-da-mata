import { Link } from 'react-router-dom';
import usePageTitle from '../../hooks/usePageTitle.js';
import { notFoundRoute } from '../../routes.js';

export default function NotFound() {
  usePageTitle(notFoundRoute.documentTitle);

  return (
    <>
      <h1 tabIndex={-1}>{notFoundRoute.title}</h1>
      <p>O endereço acessado não existe ou mudou de lugar.</p>
      <p>
        <Link to="/">Voltar para o Início</Link>
      </p>
    </>
  );
}
