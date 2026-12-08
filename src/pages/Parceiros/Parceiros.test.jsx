import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../../routes.js';
import * as services from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Parceiros, { path } from './Parceiros.page.jsx';

vi.mock('../../services/index.js', { spy: true });

const route = routes.find((item) => item.path === path);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Parceiros title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

const findCards = async () => within(await screen.findByRole('list')).getAllByRole('listitem');

describe('Página Parceiros', () => {
  afterEach(() => vi.clearAllMocks());

  it('mostra o título da rota como h1 e define o título do documento', async () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Parceiros' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
    await findCards();
  });

  it('avisa que está carregando até os dados chegarem', async () => {
    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent('Carregando parceiros');
    await findCards();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('mostra um cartão por parceiro, todos com o selo "Exemplo"', async () => {
    renderPage();

    const cards = await findCards();

    expect(cards).toHaveLength(3);
    cards.forEach((card, index) => {
      expect(
        within(card).getByRole('heading', { level: 2, name: `Parceiro exemplo ${index + 1}` }),
      ).toBeInTheDocument();
      expect(within(card).getByText('Exemplo')).toBeInTheDocument();
    });
  });

  it('não traz nada real: só dados de exemplo, sem logos, links, telefones ou endereços', async () => {
    const parceiros = await services.getParceiros();

    for (const parceiro of parceiros) {
      expect(Object.keys(parceiro).sort()).toEqual(['descricao', 'exemplo', 'nome', 'slug']);
      expect(parceiro.exemplo).toBe(true);
      expect(parceiro.nome).toMatch(/^Parceiro exemplo \d+$/);
      expect(parceiro.descricao).not.toMatch(/\d|@|https?:|www\./);
    }

    renderPage();
    await findCards();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('avisa quando os dados não carregam', async () => {
    vi.mocked(services.getParceiros).mockRejectedValueOnce(new Error('falha'));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar os parceiros.',
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();
    await findCards();

    await expectNoA11yViolations(container);
  });
});
