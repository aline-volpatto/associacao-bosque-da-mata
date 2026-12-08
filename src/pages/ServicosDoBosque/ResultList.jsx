import { Link } from 'react-router-dom';
import { categoryNames, professionalPath } from '../../lib/servicos/professionals.js';

/** Resultados da busca; cada um leva à página do profissional, onde estão os contatos. */
export default function ResultList({ professionals }) {
  return (
    <ul className="servicos__list">
      {professionals.map((professional) => (
        <li key={professional.id}>
          <Link className="servicos__result" to={professionalPath(professional.id)}>
            <span className="servicos__name">{professional.nome}</span>{' '}
            <span className="servicos__meta">
              {[categoryNames(professional), professional.descricao].filter(Boolean).join(' · ')}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
