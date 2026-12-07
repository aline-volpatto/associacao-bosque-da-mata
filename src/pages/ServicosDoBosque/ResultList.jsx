import { categoryNames } from '../../lib/servicos/professionals.js';

// Telefones e página de cada profissional ficam para a AB-044.
export default function ResultList({ professionals }) {
  return (
    <ul className="servicos__list">
      {professionals.map((professional) => (
        <li key={professional.id} className="servicos__result">
          <span className="servicos__name">{professional.nome}</span>
          <span className="servicos__meta">
            {[categoryNames(professional), professional.descricao].filter(Boolean).join(' · ')}
          </span>
        </li>
      ))}
    </ul>
  );
}
