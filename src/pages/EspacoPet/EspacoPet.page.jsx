import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ExampleBadge from '../../components/ExampleBadge/ExampleBadge.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { ESPECIES_PET } from '../../lib/validation/schemas.js';
import { getPets } from '../../services/index.js';
import PetCard from './PetCard.jsx';
import './EspacoPet.css';

export const path = '/espaco-pet';

const SECTIONS = [
  { situacao: 'perdido', heading: 'Perdidos', suffix: 'perdido' },
  { situacao: 'adocao', heading: 'Para adoção', suffix: 'para adoção' },
];

// O nome da espécie vem da mesma lista do formulário de registro.
const especieLabel = (value) => ESPECIES_PET.find((option) => option.value === value)?.label ?? value;

export default function EspacoPet({ title, documentTitle }) {
  usePageTitle(documentTitle);
  // null enquanto carrega: a lista vem do serviço (na Entrega 2, do Firebase).
  const [pets, setPets] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getPets().then(
      (list) => active && setPets(list),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="espaco-pet">
      <h1 tabIndex={-1}>{title}</h1>
      <p>Pets perdidos e pets para adoção no bairro.</p>
      <p>
        <ExampleBadge /> Os pets desta página são fictícios e as imagens são ilustrações.
      </p>
      <p>
        <Link className="espaco-pet__register" to="/espaco-pet/registrar">
          Registrar um pet
        </Link>
      </p>

      {failed && <p role="alert">Não foi possível carregar os pets. Tente recarregar a página.</p>}
      {!failed && pets === null && <p role="status">Carregando os pets…</p>}

      {pets !== null &&
        SECTIONS.map(({ situacao, heading, suffix }) => {
          const list = pets.filter((pet) => pet.situacao === situacao);
          const headingId = `espaco-pet-${situacao}`;
          return (
            <section key={situacao} aria-labelledby={headingId}>
              <h2 id={headingId}>{heading}</h2>
              {list.length === 0 ? (
                <p>Nenhum pet nesta lista por enquanto.</p>
              ) : (
                <ul className="espaco-pet__list">
                  {list.map((pet) => (
                    <PetCard key={pet.slug} pet={pet} name={`${especieLabel(pet.especie)} ${suffix}`} />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
    </div>
  );
}
