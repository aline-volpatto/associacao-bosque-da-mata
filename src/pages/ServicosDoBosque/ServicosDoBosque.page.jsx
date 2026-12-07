import { useEffect, useRef, useState } from 'react';
import usePageTitle from '../../hooks/usePageTitle.js';
import FormField from '../../components/Form/FormField.jsx';
import { findByCategory } from '../../lib/servicos/professionals.js';
import { SEARCH_MAX_LENGTH, searchProfessionals, validateSearchTerm } from '../../lib/servicos/search.js';
import { pluralize } from '../../lib/servicos/text.js';
import { getCategoriasDeServicos, getProfissionais } from '../../services/index.js';
import { categoryButtonId } from './categoryButtonId.js';
import CategoryList from './CategoryList.jsx';
import ResultList from './ResultList.jsx';
import useSearchState from './useSearchState.js';
import './ServicosDoBosque.css';

export const path = '/servicos-do-bosque';

const RESULTS_HEADING_ID = 'servicos-resultados';

export default function ServicosDoBosque({ title, documentTitle }) {
  usePageTitle(documentTitle);
  // null enquanto carrega; na Entrega 2 o serviço passa a chamar a API.
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const { query, categorySlug, setQuery, setCategory } = useSearchState();
  // Elemento que recebe o foco depois de escolher ou deixar uma categoria.
  const pendingFocusRef = useRef(null);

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

  useEffect(() => {
    if (!pendingFocusRef.current) return;
    document.getElementById(pendingFocusRef.current)?.focus();
    pendingFocusRef.current = null;
  }, [categorySlug]);

  const { valid, value, error } = validateSearchTerm(query);
  const category = data?.categories.find((item) => item.slug === categorySlug);

  let results = null;
  if (data && valid) results = searchProfessionals(data.professionals, value);
  else if (category) results = findByCategory(data.professionals, category.slug);

  let summary = '';
  if (results && valid) {
    summary = results.length
      ? `${pluralize(results.length, 'resultado', 'resultados')} para “${value}”`
      : `Nenhum profissional encontrado para “${value}”. Tente outro termo.`;
  } else if (results) {
    summary = pluralize(results.length, 'profissional', 'profissionais');
  }

  function selectCategory(slug) {
    pendingFocusRef.current = RESULTS_HEADING_ID;
    setCategory(slug);
  }

  function showCategories() {
    pendingFocusRef.current = categoryButtonId(categorySlug);
    setCategory(null);
  }

  return (
    <article className="servicos">
      <h1 tabIndex={-1}>{title}</h1>
      <p>Busque um serviço, produto ou profissional, ou escolha uma categoria.</p>

      {/* Sem <form>: não há envio nativo (nem antes da hidratação); a busca filtra ao digitar. */}
      <div role="search">
        <FormField
          id="busca-servicos"
          label="Buscar serviço, produto ou profissional"
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          maxLength={SEARCH_MAX_LENGTH}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          error={error}
        />
      </div>

      {failed && <p role="alert">Não foi possível carregar a lista. Recarregue a página.</p>}
      {!failed && !data && <p role="status">Carregando a lista…</p>}

      {category && !valid && (
        <>
          <button type="button" className="servicos__back" onClick={showCategories}>
            Ver todas as categorias
          </button>
          <h2 id={RESULTS_HEADING_ID} tabIndex={-1}>
            {category.nome}
          </h2>
        </>
      )}
      {results && valid && <h2>Resultados</h2>}

      {/* Sempre no DOM, para o leitor de tela anunciar as mudanças. */}
      <p role="status" className="servicos__summary">
        {error ? <span className="sr-only">{error}</span> : summary}
      </p>

      {results && results.length > 0 && <ResultList professionals={results} />}

      {data && !results && (
        <section aria-labelledby="servicos-categorias">
          <h2 id="servicos-categorias">Categorias</h2>
          {data.categories.length > 0 ? (
            <CategoryList categories={data.categories} onSelect={selectCategory} />
          ) : (
            <p>Ainda não há profissionais cadastrados.</p>
          )}
        </section>
      )}
    </article>
  );
}
