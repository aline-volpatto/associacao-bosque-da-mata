import { StrictMode } from 'react';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { Link, MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { routes } from '../../routes.js';
import { getProfissionais } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import ServicosDoBosque, { path } from './ServicosDoBosque.page.jsx';

// Dados fictícios: os testes não dependem dos cadastros reais.
vi.mock('../../services/index.js', () => {
  const arvores = { nome: 'Árvores', slug: 'arvores' };
  const aulas = { nome: 'Aulas', slug: 'aulas' };
  const bolos = { nome: 'Bolos', slug: 'bolos' };
  const professional = (id, nome, ...categorias) => ({
    id,
    nome,
    descricao: '',
    categorias,
    telefones: ['00000000000'],
    palavrasChave: [],
  });
  return {
    getProfissionais: vi.fn(async () => [
      professional('1', 'Exemplo Um', bolos),
      professional('2', 'Exemplo Dois', arvores),
      professional('3', 'Exemplo Três', aulas, bolos),
    ]),
    getCategoriasDeServicos: vi.fn(async () => [
      { ...arvores, total: 1 },
      { ...aulas, total: 1 },
      { ...bolos, total: 2 },
    ]),
  };
});

const route = routes.find((item) => item.path === path);

function History() {
  const navigate = useNavigate();
  const { search } = useLocation();
  return (
    <>
      <output data-testid="url">{search}</output>
      <button type="button" onClick={() => navigate(-1)}>
        voltar no histórico
      </button>
      <Link to={path}>link do menu</Link>
    </>
  );
}

// withHistory: o ajudante mostra a URL, então fica fora da comparação de hidratação.
const page = (address = path, { withHistory = true } = {}) => (
  <StrictMode>
    <MemoryRouter initialEntries={[address]}>
      <ServicosDoBosque title={route.title} documentTitle={route.documentTitle} />
      {withHistory && <History />}
    </MemoryRouter>
  </StrictMode>
);

async function renderPage(address) {
  const user = userEvent.setup();
  const view = render(page(address));
  await act(async () => {});
  return { user, ...view };
}

const searchBox = () => screen.getByRole('searchbox', { name: 'Buscar serviço, produto ou profissional' });
const url = () => screen.getByTestId('url').textContent;
const listedNames = () =>
  screen.queryAllByRole('listitem').map((item) => item.querySelector('.servicos__name').textContent);
const categoryButton = (name) => screen.getByRole('button', { name: new RegExp(`^${name} `) });
const queryCategories = () => screen.queryByRole('heading', { level: 2, name: 'Categorias' });

describe('Página Serviços do Bosque', () => {
  it('mostra o título e as categorias em ordem alfabética, por letra', async () => {
    await renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Serviços do Bosque' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['A', 'B']);
    expect(listedNames()).toEqual(['Árvores', 'Aulas', 'Bolos']);
    expect(categoryButton('Bolos')).toHaveTextContent('2 profissionais');
  });

  it('busca ao digitar, guarda o termo em ?q= e não mostra telefone nem link de profissional', async () => {
    const { user, container } = await renderPage();

    await user.type(searchBox(), 'bolos');

    expect(url()).toBe('?q=bolos');
    expect(listedNames()).toEqual(['Exemplo Um', 'Exemplo Três']);
    expect(screen.getByText('2 resultados para “bolos”')).toHaveAttribute('role', 'status');
    expect(queryCategories()).not.toBeInTheDocument();
    expect(container).not.toHaveTextContent('0000');
    expect(within(container.querySelector('article')).queryByRole('link')).not.toBeInTheDocument();

    await user.clear(searchBox());
    expect(url()).toBe('');
    expect(queryCategories()).toBeInTheDocument();
  });

  it('avisa quando nada é encontrado', async () => {
    const { user } = await renderPage();
    await user.type(searchBox(), 'zzz');
    expect(screen.getByText(/^Nenhum profissional encontrado para “zzz”/)).toBeInTheDocument();
  });

  it('abre já filtrada a partir de ?q=', async () => {
    await renderPage(`${path}?q=aulas`);
    expect(searchBox()).toHaveValue('aulas');
    expect(listedNames()).toEqual(['Exemplo Três']);
  });

  it.each([
    ['a', 'Digite pelo menos 2 letras.'],
    ['<b>', 'Use apenas letras, números e espaços.'],
    ['x'.repeat(51), 'Use no máximo 50 caracteres.'],
  ])('não busca com termo inválido (%s) e explica o motivo', async (term, message) => {
    await renderPage(`${path}?q=${encodeURIComponent(term)}`);
    expect(searchBox()).toHaveAttribute('aria-invalid', 'true');
    expect(searchBox()).toHaveAccessibleDescription(`Erro: ${message}`);
    expect(queryCategories()).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Resultados' })).not.toBeInTheDocument();
  });

  it('filtra por categoria só com o teclado, levando e devolvendo o foco', async () => {
    const { user } = await renderPage();

    categoryButton('Bolos').focus();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('heading', { level: 2, name: 'Bolos' })).toHaveFocus();
    expect(listedNames()).toEqual(['Exemplo Um', 'Exemplo Três']);

    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Ver todas as categorias' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(categoryButton('Bolos')).toHaveFocus();
  });

  it('digitar na busca desfaz o filtro de categoria', async () => {
    const { user } = await renderPage();
    await user.click(categoryButton('Árvores'));
    await user.type(searchBox(), 'aulas');
    expect(listedNames()).toEqual(['Exemplo Três']);
    await user.clear(searchBox());
    expect(queryCategories()).toBeInTheDocument();
  });

  it('volta ao começo quando o link do menu é usado, e recupera o termo com Voltar', async () => {
    const { user } = await renderPage(`${path}?q=aulas`);

    await user.click(screen.getByRole('link', { name: 'link do menu' }));
    expect(searchBox()).toHaveValue('');
    expect(queryCategories()).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'voltar no histórico' }));
    expect(searchBox()).toHaveValue('aulas');
  });

  it('avisa quando a lista não carrega', async () => {
    // Duas falhas: o StrictMode executa o efeito duas vezes.
    getProfissionais.mockRejectedValueOnce(new Error('falha')).mockRejectedValueOnce(new Error('falha'));
    render(page());
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar a lista.');
  });

  it('o HTML pré-renderizado ignora ?q= e não tem formulário; a hidratação não dá erro', async () => {
    const address = `${path}?q=aulas`;
    const alone = { withHistory: false };
    const html = renderToString(page(path, alone));
    expect(html).not.toContain('<form');
    // O primeiro render do navegador (com ?q=) precisa ser igual ao do servidor (sem).
    expect(renderToString(page(address, alone))).toBe(html);

    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.append(container);
    const recoverableErrors = [];
    const consoleError = vi.spyOn(console, 'error');
    let root;
    await act(async () => {
      root = hydrateRoot(container, page(address, alone), {
        onRecoverableError: (error) => recoverableErrors.push(error),
      });
    });

    expect(recoverableErrors).toEqual([]);
    expect(consoleError).not.toHaveBeenCalled();
    expect(within(container).getByRole('searchbox')).toHaveValue('aulas');
    expect(container).toHaveTextContent('Exemplo Três');

    act(() => root.unmount());
    container.remove();
    consoleError.mockRestore();
  });

  it.each([
    ['categorias', path],
    ['resultados', `${path}?q=bolos`],
    ['erro', `${path}?q=a`],
  ])('não tem violações de acessibilidade (%s)', async (_, address) => {
    const { container } = await renderPage(address);
    await expectNoA11yViolations(container);
  });
});
