import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ExampleBadge from '../../components/ExampleBadge/ExampleBadge.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { documentTitleFor } from '../../routes.js';
import { getPet } from '../../services/index.js';
import NotFound from '../NotFound/NotFound.jsx';
import FoundPetButton from './FoundPetButton.jsx';
import { especieLabel, petName } from './petName.js';
import './Pet.css';

export const path = '/espaco-pet/:pet';

export default function Pet({ title, documentTitle }) {
  const { pet: slug } = useParams();
  // A key zera o estado quando o endereço muda de um pet para outro.
  return <PetBySlug key={slug} slug={slug} title={title} documentTitle={documentTitle} />;
}

function PetBySlug({ slug, title, documentTitle }) {
  // undefined enquanto carrega; null quando o pet não existe.
  const [pet, setPet] = useState(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getPet(slug).then(
      (found) => active && setPet(found),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [slug]);

  if (pet === null) return <NotFound />;
  return <PetView pet={pet} failed={failed} title={title} documentTitle={documentTitle} />;
}

// O mesmo <h1> serve para o carregamento e para o pet, para não perder o foco dado pelo Layout.
function PetView({ pet, failed, title, documentTitle }) {
  const name = pet ? petName(pet) : title;
  usePageTitle(pet ? documentTitleFor(name) : documentTitle);

  return (
    <div className="pet">
      <h1 tabIndex={-1}>{name}</h1>
      {failed && <p role="alert">Não foi possível carregar este pet. Tente recarregar a página.</p>}
      {!failed && !pet && <p role="status">Carregando o pet…</p>}
      {pet && <PetDetails pet={pet} />}
      <p>
        <Link className="pet__back" to="/espaco-pet">
          Voltar ao Espaço Pet
        </Link>
      </p>
    </div>
  );
}

function PetDetails({ pet }) {
  return (
    <>
      {pet.exemplo && (
        <p>
          <ExampleBadge /> Este pet é fictício e as imagens são ilustrações.
        </p>
      )}
      <ul className="pet__gallery" aria-label="Fotos">
        {pet.fotos.map(({ src, alt }) => (
          <li key={alt}>
            <img className="pet__photo" src={src} alt={alt} width="240" height="180" />
          </li>
        ))}
      </ul>
      <p>Espécie: {especieLabel(pet.especie)}</p>
      <p>{pet.descricao}</p>
      {pet.local && <p className="pet__place">Visto pela última vez: {pet.local}</p>}
      {pet.situacao === 'perdido' && <FoundPetButton />}
    </>
  );
}
