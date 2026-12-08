import { StrictMode } from 'react';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { documentTitleFor, routes } from '../../routes.js';
import { getProfissionais } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import ServicosCategoria, { path } from './ServicosCategoria.page.jsx';

// Dados fictícios: os testes não dependem dos cadastros reais.
vi.mock('../../services/index.js', () => {
  const aulas = { nome: 'Aulas', slug: 'aulas' };
  const bolos = { nome: 'Bolos', slug: 'bolos' };
  const professional = (id, nome, ...categorias) => ({
    id,
    nome,
    descricao: '',
    categorias,
    telefones: ['11999999999'],
    temWhatsApp: true,
  });
  return {
    getProfissionais: vi.fn(async () => [
      professional('1', 'Exemplo Um', bolos),
      professional('2', 'Exemplo Dois', aulas),
      professional('3', 'Exemplo Três', aulas, bolos),
    ]),
    getCategoriasDeServicos: vi.fn(async () => [
      { ...aulas, total: 2 },
      { ...bolos, total: 2 },
    ]),
  };
});

const route = routes.find((item) => item.path === path);

const page = (address) => (
  <StrictMode>
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path={path} element={<ServicosCategoria title={route.title} documentTitle={route.documentTitle} />} />
      </Routes>
    </MemoryRouter>
  </StrictMode>
);

async function renderCategory(slug) {
  const view = render(page(`/servicos-do-bosque/categoria/${slug}`));
  await act(async () => {});
  return view;
}

const heading = () => screen.getByRole('heading', { level: 1 });
const names = () => screen.queryAllByRole('heading', { level: 2 }).map((item) => item.textContent);

describe('Página de categoria dos Serviços do Bosque', () => {
  it('é uma rota dinâmica de routes.js, fora do menu', () => {
    expect(route.dynamic).toBe(true);
    expect(route.inMenu).toBe(false);
  });

  it('mostra só os profissionais da categoria, com os contatos e a volta à lista', async () => {
    await renderCategory('bolos');

    expect(heading()).toHaveTextContent('Bolos');
    expect(document.title).toBe(documentTitleFor('Bolos'));
    expect(screen.getByText('2 profissionais')).toBeInTheDocument();
    expect(names()).toEqual(['Exemplo Um', 'Exemplo Três']);
    expect(screen.getByRole('link', { name: 'Exemplo Três' })).toHaveAttribute('href', '/servicos-do-bosque/profissional/3');
    expect(screen.getAllByRole('link', { name: /^Ligar para/ })).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: /^WhatsApp de/ })).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Todas as categorias' })).toHaveAttribute('href', '/servicos-do-bosque');
  });

  it.each(['nao-existe', 'Bolos', '%3Cscript%3E'])(
    'avisa que a categoria %s não existe, sem repetir o endereço',
    async (slug) => {
      const { container } = await renderCategory(slug);

      expect(heading()).toHaveTextContent('Categoria não encontrada');
      expect(document.title).toBe(documentTitleFor('Categoria não encontrada'));
      expect(screen.getByText('Essa categoria não existe.')).toBeInTheDocument();
      expect(names()).toEqual([]);
      expect(container).not.toHaveTextContent('script');
      expect(screen.getByRole('link', { name: 'Todas as categorias' })).toBeInTheDocument();
    },
  );

  it('mantém o mesmo h1 do carregamento até a lista, para não perder o foco', async () => {
    render(page('/servicos-do-bosque/categoria/aulas'));
    const loading = heading();
    expect(loading).toHaveTextContent(route.title);
    loading.focus();

    await act(async () => {});

    expect(heading()).toBe(loading);
    expect(loading).toHaveFocus();
    expect(loading).toHaveTextContent('Aulas');
  });

  it('avisa quando a lista não carrega', async () => {
    // Duas falhas: o StrictMode executa o efeito duas vezes.
    getProfissionais.mockRejectedValueOnce(new Error('falha')).mockRejectedValueOnce(new Error('falha'));
    render(page('/servicos-do-bosque/categoria/bolos'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar a lista.');
  });

  it.each(['bolos', 'nao-existe'])('não tem violações de acessibilidade (%s)', async (slug) => {
    const { container } = await renderCategory(slug);
    await expectNoA11yViolations(container);
  });
});
