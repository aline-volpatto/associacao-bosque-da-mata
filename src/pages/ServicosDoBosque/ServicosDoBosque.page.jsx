import { useEffect, useState } from 'react';
import usePageTitle from '../../hooks/usePageTitle.js';
import FormField from '../../components/Form/FormField.jsx';
import { SEARCH_MAX_LENGTH, searchProfessionals, validateSearchTerm } from '../../lib/servicos/search.js';
import { pluralize } from '../../lib/servicos/text.js';
import { getCategoriasDeServicos, getProfissionais } from '../../services/index.js';
import CategoryList from './CategoryList.jsx';
import ResultList from './ResultList.jsx';
import useSearchState from './useSearchState.js';
import './ServicosDoBosque.css';

export const path = '/servicos-do-bosque';

export default function ServicosDoBosque({ title, documentTitle }) {
  usePageTitle(documentTitle);
  // null enquanto carrega; na Entrega 2 o serviço passa a ler do Firebase.
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const { query, setQuery } = useSearchState();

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

  const { valid, value, error } = validateSearchTerm(query);
  const results = data && valid ? searchProfessionals(data.professionals, value) : null;

  let summary = '';
  if (results) {
    summary = results.length
      ? `${pluralize(results.length, 'resultado', 'resultados')} para “${value}”`
      : `Nenhum profissional encontrado para “${value}”. Tente outro termo.`;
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

      {results && <h2>Resultados</h2>}

      {/* Sempre no DOM, para o leitor de tela anunciar as mudanças. */}
      <p role="status" className="servicos__summary">
        {error ? <span className="sr-only">{error}</span> : summary}
      </p>

      {results && results.length > 0 && <ResultList professionals={results} />}

      {data && !results && (
        <section aria-labelledby="servicos-categorias">
          <h2 id="servicos-categorias">Categorias</h2>
          {data.categories.length > 0 ? (
            <CategoryList categories={data.categories} />
          ) : (
            <p>Ainda não há profissionais cadastrados.</p>
          )}
        </section>
      )}
    </article>
  );
}
