import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter } from 'react-router-dom';
import App from '../../App.jsx';
import { routes } from '../../routes.js';
import { getEventos } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Eventos, { path } from './Eventos.page.jsx';
import { formatData, formatHora } from './formatEvento.js';

const route = routes.find((item) => item.path === path);
const NATAL = 'natal-do-bosque-2026';

function page() {
  return <Eventos title={route.title} documentTitle={route.documentTitle} />;
}

function renderPage(url = path) {
  return render(<MemoryRouter initialEntries={[url]}>{page()}</MemoryRouter>);
}

const natal = () => screen.getByRole('article', { name: 'Natal do Bosque' });
const afterTimers = () => new Promise((resolve) => setTimeout(resolve, 10));

describe('Página Eventos', () => {
  it('corresponde à rota /eventos, com h1 e título do documento', () => {
    renderPage();

    expect(path).toBe('/eventos');
    expect(screen.getByRole('heading', { level: 1, name: 'Eventos' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
  });

  it('mostra o Natal do Bosque com data, hora, local, o que levar e arrecadação', () => {
    renderPage();
    const evento = within(natal());

    expect(evento.getByRole('heading', { level: 2, name: 'Natal do Bosque' })).toBeInTheDocument();
    const quando = evento.getByText('domingo, 13 de dezembro de 2026, às 10h');
    expect(quando.tagName).toBe('TIME');
    expect(quando).toHaveAttribute('datetime', '2026-12-13T10:00');
    expect(evento.getByText('Lagoa do Bosque')).toBeInTheDocument();
    expect(evento.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Cada família leva uma bebida (água, suco ou refrigerante).',
      'Arrecadação de alimentos para doação: levar 1 kg de alimento não perecível.',
    ]);
  });

  it('avisa que as fotos virão depois, sem link para álbum', () => {
    renderPage();

    expect(screen.getByText('As fotos estarão disponíveis após o evento.')).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('mostra somente os eventos da fonte de dados, cada um com a sua âncora', async () => {
    const eventos = await getEventos();
    renderPage();

    const cartoes = screen.getAllByRole('article');
    expect(cartoes.map((cartao) => cartao.id)).toEqual(eventos.map((evento) => evento.slug));
    cartoes.forEach((cartao) => expect(cartao).toHaveAttribute('tabindex', '-1'));
  });

  it('o HTML pré-renderizado já traz o evento e a âncora', () => {
    const html = renderToString(<MemoryRouter initialEntries={[path]}>{page()}</MemoryRouter>);

    expect(html).toContain(`id="${NATAL}"`);
    expect(html).toContain('Lagoa do Bosque');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();

    await expectNoA11yViolations(container);
  });
});

describe('Eventos: âncora por evento', () => {
  afterEach(() => {
    delete Element.prototype.scrollIntoView;
  });

  it('leva a tela e o foco ao evento de /eventos#<slug>', async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderPage(`${path}#${NATAL}`);

    await waitFor(() => expect(natal()).toHaveFocus());
    expect(scrollIntoView.mock.contexts[0]).toBe(natal());
  });

  it.each(['', '#nao-existe', '#conteudo', '#%E0%A4%A', `#${NATAL}-titulo`])(
    'não move o foco com o hash "%s"',
    async (hash) => {
      renderPage(`${path}${hash}`);

      await afterTimers();
      expect(document.body).toHaveFocus();
    },
  );

  it('vindo de outra página, o foco fica no evento e não no h1', async () => {
    const user = userEvent.setup();
    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/quem-somos']}>
          <Link to={`${path}#${NATAL}`}>ir ao evento</Link>
          <App />
        </MemoryRouter>
      </StrictMode>,
    );

    await user.click(screen.getByRole('link', { name: 'ir ao evento' }));

    await waitFor(() => expect(natal()).toHaveFocus());
    await afterTimers();
    expect(natal()).toHaveFocus();
  });

  it('seguir o mesmo link outra vez volta a focar o evento', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={[path]}>
        <Link to={`${path}#${NATAL}`}>ir ao evento</Link>
        {page()}
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: 'ir ao evento' });

    await user.click(link);
    await waitFor(() => expect(natal()).toHaveFocus());
    await user.click(link);
    await waitFor(() => expect(natal()).toHaveFocus());
  });
});

describe('formatação de data e hora', () => {
  it('escreve a data por extenso no dia certo', () => {
    expect(formatData('2027-01-01')).toBe('sexta-feira, 1 de janeiro de 2027');
  });

  it.each([
    ['10:00', '10h'],
    ['09:30', '9h30'],
  ])('escreve %s como %s', (hora, esperado) => {
    expect(formatHora(hora)).toBe(esperado);
  });
});
