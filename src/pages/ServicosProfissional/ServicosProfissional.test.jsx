import { StrictMode } from 'react';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { documentTitleFor, routes } from '../../routes.js';
import { getProfissional } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import ServicosProfissional, { path } from './ServicosProfissional.page.jsx';

// Dados fictícios: os testes não dependem dos cadastros reais.
vi.mock('../../services/index.js', () => {
  const bolos = { nome: 'Bolos', slug: 'bolos' };
  const aulas = { nome: 'Aulas', slug: 'aulas' };
  const professionals = {
    1: {
      id: '1',
      nome: 'Exemplo Um',
      descricao: 'Descrição de exemplo',
      categorias: [bolos, aulas],
      telefones: ['11999999999', '1133333333'],
      temWhatsApp: true,
      palavrasChave: ['termo oculto'],
    },
    2: {
      id: '2',
      nome: 'Exemplo Dois',
      descricao: '',
      categorias: [aulas],
      telefones: ['11999999999'],
      temWhatsApp: false,
      palavrasChave: [],
    },
  };
  return { getProfissional: vi.fn(async (id) => professionals[id] ?? null) };
});

const route = routes.find((item) => item.path === path);

const page = (id) => (
  <StrictMode>
    <MemoryRouter initialEntries={[`/servicos-do-bosque/profissional/${id}`]}>
      <Routes>
        <Route path={path} element={<ServicosProfissional title={route.title} documentTitle={route.documentTitle} />} />
      </Routes>
    </MemoryRouter>
  </StrictMode>
);

async function renderProfessional(id) {
  const view = render(page(id));
  await act(async () => {});
  return view;
}

const heading = () => screen.getByRole('heading', { level: 1 });

describe('Página do profissional', () => {
  it('é uma rota dinâmica de routes.js, fora do menu', () => {
    expect(route.dynamic).toBe(true);
    expect(route.inMenu).toBe(false);
  });

  it('mostra os dados do cadastro, os contatos e a volta à categoria', async () => {
    const { container } = await renderProfessional('1');

    expect(heading()).toHaveTextContent('Exemplo Um');
    expect(document.title).toBe(documentTitleFor('Exemplo Um'));
    expect(screen.getByText('Bolos · Aulas')).toBeInTheDocument();
    expect(screen.getByText('Descrição de exemplo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Telefones' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Ligar para Exemplo Um/ })).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: /^WhatsApp de Exemplo Um/ })).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Categoria Bolos' })).toHaveAttribute(
      'href',
      '/servicos-do-bosque/categoria/bolos',
    );
    // Palavras-chave servem só à busca.
    expect(container).not.toHaveTextContent('termo oculto');
  });

  it('respeita o cadastro sem WhatsApp e com um telefone só', async () => {
    await renderProfessional('2');

    expect(screen.getByRole('heading', { level: 2, name: 'Telefone' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^WhatsApp/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Ligar para Exemplo Dois/ })).toBeInTheDocument();
  });

  it.each(['999', 'abc', '%3Cscript%3E'])('mostra "não encontrado" para o endereço %s, sem repeti-lo', async (id) => {
    const { container } = await renderProfessional(id);

    expect(heading()).toHaveTextContent('Profissional não encontrado');
    expect(document.title).toBe(documentTitleFor('Profissional não encontrado'));
    expect(container).not.toHaveTextContent(decodeURIComponent(id));
    expect(screen.queryByRole('link', { name: /^Ligar/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Todas as categorias' })).toHaveAttribute('href', '/servicos-do-bosque');
  });

  it('mantém o mesmo h1 do carregamento até os dados, para não perder o foco', async () => {
    render(page('1'));
    const loading = heading();
    expect(loading).toHaveTextContent(route.title);
    loading.focus();

    await act(async () => {});

    expect(heading()).toBe(loading);
    expect(loading).toHaveFocus();
    expect(loading).toHaveTextContent('Exemplo Um');
  });

  it('avisa quando o cadastro não carrega', async () => {
    // Duas falhas: o StrictMode executa o efeito duas vezes.
    getProfissional.mockRejectedValueOnce(new Error('falha')).mockRejectedValueOnce(new Error('falha'));
    render(page('1'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar este cadastro.');
  });

  it.each(['1', '999'])('não tem violações de acessibilidade (%s)', async (id) => {
    const { container } = await renderProfessional(id);
    await expectNoA11yViolations(container);
  });
});
