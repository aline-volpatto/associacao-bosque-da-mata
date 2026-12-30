import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProfessionalCard from '../../components/ProfessionalCard/ProfessionalCard.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import { findByCategory } from '../../lib/servicos/professionals.js';
import { pluralize } from '../../lib/servicos/text.js';
import { documentTitleFor } from '../../routes.js';
import { getCategoriasDeServicos, getProfissionais } from '../../services/index.js';
import './ServicosCategoria.css';

export const path = '/servicos-do-bosque/categoria/:categoria';

const NOT_FOUND_TITLE = 'Categoria não encontrada';

export default function ServicosCategoria({ title, documentTitle }) {
  const { categoria: slug } = useParams();
  // null enquanto carrega; na Entrega 2 o serviço passa a ler do Firebase.
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getProfissionais(), getCategoriasDeServicos()]).then(
      ([professionals, categories]) => active && setData({ professionals, categories }),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, []);

  const category = data?.categories.find((item) => item.slug === slug);
  const notFound = Boolean(data) && !category;
  const heading = category?.nome ?? (notFound ? NOT_FOUND_TITLE : title);
  usePageTitle(category || notFound ? documentTitleFor(heading) : documentTitle);

  const professionals = category ? findByCategory(data.professionals, category.slug) : [];

  return (
    <article className="categoria">
      <p>
        <Link className="categoria__back" to="/servicos-do-bosque">
          Todas as categorias
        </Link>
      </p>
      {/* Sempre o mesmo elemento: o foco dado pelo Layout se mantém quando os dados chegam. */}
      <h1 tabIndex={-1}>{heading}</h1>

      {failed && <p role="alert">Não foi possível carregar a lista. Recarregue a página.</p>}
      {!failed && !data && <p role="status">Carregando a lista…</p>}
      {notFound && <p>Essa categoria não existe.</p>}

      {category && (
        <>
          <p>{pluralize(professionals.length, 'profissional', 'profissionais')}</p>
          <ul className="categoria__list">
            {professionals.map((professional) => (
              <ProfessionalCard key={professional.id} professional={professional} />
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
