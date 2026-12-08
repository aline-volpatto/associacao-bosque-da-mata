import { Link } from 'react-router-dom';
import ExampleBadge from '../../components/ExampleBadge/ExampleBadge.jsx';

/** Cartão de um pet na lista, com link para a página dele. */
export default function PetCard({ pet, name }) {
  const [photo] = pet.fotos;

  return (
    <li className="pet-card">
      {photo && <img className="pet-card__image" src={photo.src} alt={photo.alt} width="240" height="180" />}
      <div className="pet-card__body">
        <h3 className="pet-card__name">
          <Link to={`/espaco-pet/${pet.slug}`}>{name}</Link>
        </h3>
        {pet.exemplo && <ExampleBadge />}
        <p>{pet.descricao}</p>
        {pet.local && <p className="pet-card__place">Visto pela última vez: {pet.local}</p>}
      </div>
    </li>
  );
}
