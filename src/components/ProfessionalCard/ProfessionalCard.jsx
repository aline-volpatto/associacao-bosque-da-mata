import { Link } from 'react-router-dom';
import { categoryNames, professionalPath } from '../../lib/servicos/professionals.js';
import PhoneContact from './PhoneContact.jsx';
import './ProfessionalCard.css';

/** Cartão de um profissional, para dentro de uma lista: nome (com link para a página dele), o que faz e telefones. */
export default function ProfessionalCard({ professional }) {
  const { id, nome, descricao, telefones, temWhatsApp } = professional;

  return (
    <li className="professional-card">
      <h2 className="professional-card__name">
        <Link className="professional-card__link" to={professionalPath(id)}>
          {nome}
        </Link>
      </h2>
      <p className="professional-card__about">
        {[categoryNames(professional), descricao].filter(Boolean).join(' · ')}
      </p>
      <ul className="professional-card__phones">
        {telefones.map((phone) => (
          <PhoneContact key={phone} phone={phone} name={nome} allowWhatsApp={temWhatsApp} />
        ))}
      </ul>
    </li>
  );
}
