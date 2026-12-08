import { categoryNames } from '../../lib/servicos/professionals.js';
import PhoneContact from './PhoneContact.jsx';
import './ProfessionalCard.css';

/** Cartão de um profissional, para dentro de uma lista: nome, o que faz e telefones. */
export default function ProfessionalCard({ professional }) {
  const { nome, descricao, telefones, temWhatsApp } = professional;

  return (
    <li className="professional-card">
      <h2 className="professional-card__name">{nome}</h2>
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
