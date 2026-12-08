import { useState, useSyncExternalStore } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom';

const QUERY_PARAM = 'q';
// Marca, no histórico, as trocas de URL feitas por esta própria página.
const OWN_CHANGE = { buscaDeServicos: true };

const subscribe = () => () => {};

/**
 * Estado da busca (espelhado em ?q=) e da categoria escolhida.
 *
 * A pré-renderização não conhece o ?q=, então a URL só é lida depois da hidratação.
 * O campo tem estado próprio, para nenhuma letra se perder ao digitar rápido; ele volta a
 * seguir a URL quando a navegação vem de fora (Voltar, menu ou link).
 */
export default function useSearchState() {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigationType = useNavigationType();

  const urlQuery = hydrated ? (searchParams.get(QUERY_PARAM) ?? '') : '';
  const entry = hydrated ? location.key : null;
  const [state, setState] = useState({ entry, query: urlQuery, categorySlug: null });

  // Ajuste durante a renderização (e não em efeito) quando a entrada do histórico muda.
  if (entry !== state.entry) {
    const ownChange = navigationType === 'REPLACE' && Boolean(location.state?.buscaDeServicos);
    setState(
      ownChange && state.entry !== null
        ? { ...state, entry }
        : { entry, query: urlQuery, categorySlug: null },
    );
  }

  function change(query, categorySlug) {
    setState((current) => ({ ...current, query, categorySlug }));
    // replace: não enche o histórico do navegador a cada letra digitada.
    setSearchParams(query ? { [QUERY_PARAM]: query } : {}, { replace: true, state: OWN_CHANGE });
  }

  return {
    query: state.query,
    categorySlug: state.categorySlug,
    setQuery: (query) => change(query, null),
    setCategory: (slug) => change('', slug),
  };
}
