import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import App from '../../App.jsx';
import { SERVICOS_DO_BOSQUE_URL } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import MenuDrawer from './MenuDrawer.jsx';

// O jsdom não abre <dialog> como modal. Estes substitutos só ligam e desligam o atributo "open";
// o foco preso e o fundo inerte são do navegador e não são testados aqui.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close ??= function close() {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

function NavigateElsewhere() {
  const navigate = useNavigate();
  return (
    <button type="button" data-testid="navegar" onClick={() => navigate('/eventos')}>
      navegar
    </button>
  );
}

function renderMenu(path = '/') {
  const user = userEvent.setup();
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <MenuDrawer />
      <NavigateElsewhere />
    </MemoryRouter>,
  );
  return { user, ...view };
}

const getOpener = () => screen.getByRole('button', { name: 'Menu' });
const queryDialog = () => screen.queryByRole('dialog');

async function openMenu(user) {
  await user.click(getOpener());
  return screen.getByRole('dialog', { name: 'Menu' });
}

describe('MenuDrawer', () => {
  it('começa fechado, com o botão ligado ao painel', () => {
    const { container } = renderMenu();
    expect(queryDialog()).not.toBeInTheDocument();
    expect(getOpener()).toHaveAttribute('aria-expanded', 'false');
    expect(getOpener()).toHaveAttribute('aria-controls', container.querySelector('dialog').id);
  });

  it('mostra os 12 itens na ordem do desenho', async () => {
    const { user } = renderMenu();
    const dialog = await openMenu(user);
    expect(getOpener()).toHaveAttribute('aria-expanded', 'true');
    expect(within(dialog).getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Quem somos',
      'Calendário',
      'Código de conduta',
      'Grupos de WhatsApp',
      'Ocorrências',
      'Telefones úteis',
      'Eventos',
      'Fotos',
      'Parceiros',
      'Espaço Pet',
      'Faça parte',
      'Serviços do Bosque (abre em nova aba)',
    ]);
  });

  it('marca a página atual', async () => {
    const { user } = renderMenu('/calendario');
    const dialog = await openMenu(user);
    expect(within(dialog).getByRole('link', { name: 'Calendário' })).toHaveAttribute('aria-current', 'page');
    expect(within(dialog).getByRole('link', { name: 'Quem somos' })).not.toHaveAttribute('aria-current');
  });

  it('numa subpágina, não marca o item da seção como página atual', async () => {
    const { user } = renderMenu('/espaco-pet/registrar');
    const dialog = await openMenu(user);
    expect(within(dialog).getByRole('link', { name: 'Espaço Pet' })).not.toHaveAttribute('aria-current');
  });

  it('atualiza o botão quando o navegador fecha o painel por conta própria', async () => {
    const { user } = renderMenu();
    const dialog = await openMenu(user);
    act(() => dialog.close());
    expect(getOpener()).toHaveAttribute('aria-expanded', 'false');
  });

  it('continua aberto quando o item é aberto em outra aba', async () => {
    const { user } = renderMenu();
    await openMenu(user);
    await user.keyboard('{Control>}');
    await user.click(screen.getByRole('link', { name: 'Fotos' }));
    await user.keyboard('{/Control}');
    expect(queryDialog()).toBeInTheDocument();
  });

  it('no site, ao escolher um item o foco vai para o título da nova página', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    await openMenu(user);
    await user.click(screen.getByRole('link', { name: 'Fotos' }));
    expect(queryDialog()).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Fotos' })).toHaveFocus();
  });

  it('abre "Serviços do Bosque" em nova aba, com aviso e sem passar referência', async () => {
    const { user } = renderMenu();
    const dialog = await openMenu(user);
    const link = within(dialog).getByRole('link', { name: 'Serviços do Bosque (abre em nova aba)' });
    expect(link).toHaveAttribute('href', SERVICOS_DO_BOSQUE_URL);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('abre pelo teclado e fecha com Esc, devolvendo o foco ao botão', async () => {
    const { user } = renderMenu();
    getOpener().focus();
    await user.keyboard('{Enter}');
    screen.getByRole('button', { name: 'Fechar menu' }).focus();

    await user.keyboard('{Escape}');
    expect(queryDialog()).not.toBeInTheDocument();
    expect(getOpener()).toHaveFocus();
    expect(getOpener()).toHaveAttribute('aria-expanded', 'false');
  });

  it('fecha pelo botão "Fechar menu"', async () => {
    const { user } = renderMenu();
    await openMenu(user);
    await user.click(screen.getByRole('button', { name: 'Fechar menu' }));
    expect(queryDialog()).not.toBeInTheDocument();
    expect(getOpener()).toHaveFocus();
  });

  it('fecha ao clicar no fundo, mas não ao clicar dentro do painel', async () => {
    const { user } = renderMenu();
    const dialog = await openMenu(user);

    await user.click(within(dialog).getByRole('heading', { name: 'Menu' }));
    expect(queryDialog()).toBeInTheDocument();

    await user.click(dialog);
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('fecha ao escolher um item, inclusive o da página atual', async () => {
    const { user } = renderMenu('/fotos');
    await openMenu(user);
    await user.click(screen.getByRole('link', { name: 'Fotos' }));
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('fecha quando a página muda sem clique no menu', async () => {
    const { user } = renderMenu();
    await openMenu(user);
    // O botão de teste fica fora do painel (num navegador, estaria inerte).
    await user.click(screen.getByTestId('navegar'));
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('não tem violações de acessibilidade com o menu aberto', async () => {
    const { user, container } = renderMenu();
    await openMenu(user);
    await expectNoA11yViolations(container);
  });
});
