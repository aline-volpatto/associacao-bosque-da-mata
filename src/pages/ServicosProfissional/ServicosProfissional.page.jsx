import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PhoneContact from '../../components/ProfessionalCard/PhoneContact.jsx';
import '../../components/ProfessionalCard/ProfessionalCard.css';
import usePageTitle from '../../hooks/usePageTitle.js';
import { categoryPath } from '../../lib/servicos/categories.js';
import { categoryNames } from '../../lib/servicos/professionals.js';
import { documentTitleFor } from '../../routes.js';
import { getProfissional } from '../../services/index.js';
import './ServicosProfissional.css';

export const path = '/servicos-do-bosque/profissional/:id';

const NOT_FOUND_TITLE = 'Profissional não encontrado';

export default function ServicosProfissional({ title, documentTitle }) {
  const { id } = useParams();
  // A key zera o estado quando o endereço muda de um profissional para outro.
  return <ProfessionalById key={id} id={id} title={title} documentTitle={documentTitle} />;
}

function ProfessionalById({ id, title, documentTitle }) {
  // undefined enquanto carrega; null quando o profissional não existe.
  const [professional, setProfessional] = useState(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getProfissional(id).then(
      (found) => active && setProfessional(found),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [id]);

  const notFound = professional === null;
  const heading = professional?.nome ?? (notFound ? NOT_FOUND_TITLE : title);
  usePageTitle(professional || notFound ? documentTitleFor(heading) : documentTitle);

  // Volta à primeira categoria do cadastro; sem cadastro, à lista de categorias.
  const [mainCategory] = professional?.categorias ?? [];

  return (
    <article className="profissional">
      <p>
        <Link
          className="profissional__back"
          to={mainCategory ? categoryPath(mainCategory.slug) : '/servicos-do-bosque'}
        >
          {mainCategory ? `Categoria ${mainCategory.nome}` : 'Todas as categorias'}
        </Link>
      </p>
      {/* Sempre o mesmo elemento: o foco dado pelo Layout se mantém quando os dados chegam. */}
      <h1 tabIndex={-1}>{heading}</h1>

      {failed && <p role="alert">Não foi possível carregar este cadastro. Recarregue a página.</p>}
      {!failed && professional === undefined && <p role="status">Carregando o cadastro…</p>}
      {notFound && <p>Esse endereço não corresponde a nenhum profissional.</p>}
      {professional && <ProfessionalDetails professional={professional} />}
    </article>
  );
}

function ProfessionalDetails({ professional }) {
  const { nome, descricao, telefones, temWhatsApp } = professional;

  return (
    <>
      <p className="profissional__categories">{categoryNames(professional)}</p>
      {descricao && <p>{descricao}</p>}
      <h2>{telefones.length > 1 ? 'Telefones' : 'Telefone'}</h2>
      <div className="profissional__contacts">
        <ul className="professional-card__phones">
          {telefones.map((phone) => (
            <PhoneContact key={phone} phone={phone} name={nome} allowWhatsApp={temWhatsApp} />
          ))}
        </ul>
      </div>
    </>
  );
}
