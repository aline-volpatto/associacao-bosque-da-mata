import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter } from 'react-router-dom';
import App from '../../App.jsx';
import { routes } from '../../routes.js';
import * as services from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import { setClock } from '../../lib/date.js';
import Eventos, { path } from './Eventos.page.jsx';
import { formatData, formatHora } from './formatEvento.js';

vi.mock('../../services/index.js', { spy: true });

const route = routes.find((item) => item.path === path);
const NATAL = 'natal-do-bosque-2026';

function page() {
  return <Eventos title={route.title} documentTitle={route.documentTitle} />;
}

function renderPage(url = path) {
  return render(<MemoryRouter initialEntries={[url]}>{page()}</MemoryRouter>);
}

const natal = () => screen.getByRole('article', { name: 'Natal do Bosque' });
const findNatal = () => screen.findByRole('article', { name: 'Natal do Bosque' });
// Relógio falso só para o setTimeout: o adiamento do foco (useEventoAnchor) é avançado à mão,
// sem esperar tempo real. Quem usa este helper chama `vi.useFakeTimers` antes de renderizar.
const afterTimers = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(10);
  });

describe('Página Eventos', () => {
  afterEach(() => vi.clearAllMocks());

  it('corresponde à rota /eventos, com h1 e título do documento', async () => {
    renderPage();

    expect(path).toBe('/eventos');
    expect(screen.getByRole('heading', { level: 1, name: 'Eventos' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
    await findNatal();
  });

  it('avisa que está carregando até os dados chegarem', async () => {
    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent('Carregando eventos…');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    await findNatal();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('avisa quando os dados não carregam', async () => {
    vi.mocked(services.getEventos).mockRejectedValueOnce(new Error('falha'));
    renderPage(`${path}#${NATAL}`);

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os eventos.');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(document.body).toHaveFocus();
  });

  it('mostra o Natal do Bosque com data, hora, local, o que levar e arrecadação', async () => {
    renderPage();
    await findNatal();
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

  it('avisa que as fotos virão depois, sem link para álbum', async () => {
    renderPage();
    await findNatal();

    expect(screen.getByText('As fotos estarão disponíveis após o evento.')).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('mostra somente os eventos da fonte de dados, cada um com a sua âncora', async () => {
    const eventos = await services.getEventos();
    renderPage();
    await findNatal();

    const cartoes = screen.getAllByRole('article');
    expect(cartoes.map((cartao) => cartao.id)).toEqual(eventos.map((evento) => evento.slug));
    cartoes.forEach((cartao) => expect(cartao).toHaveAttribute('tabindex', '-1'));
  });

  it('o HTML pré-renderizado sai com o aviso de carregamento, sem o evento', () => {
    const html = renderToString(<MemoryRouter initialEntries={[path]}>{page()}</MemoryRouter>);

    expect(html).toContain('Carregando eventos…');
    expect(html).not.toContain(`id="${NATAL}"`);
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();
    await findNatal();

    await expectNoA11yViolations(container);
  });
});

describe('Evento realizado (AB-062)', () => {
  afterEach(() => {
    setClock();
    vi.clearAllMocks();
  });

  it.each([
    ['na véspera', new Date(2026, 11, 12, 23, 59), true],
    ['no dia, de madrugada', new Date(2026, 11, 13, 0, 0), true],
    ['no dia, à noite', new Date(2026, 11, 13, 23, 59), true],
    ['no dia seguinte', new Date(2026, 11, 14, 0, 0), false],
    ['meses depois', new Date(2027, 5, 1, 12, 0), false],
  ])('%s: presença=%s, selo=%s', async (_, hoje, ainda) => {
    setClock(() => hoje);
    renderPage();
    await findNatal();
    const evento = within(natal());

    expect(evento.queryAllByRole('button', { name: /confirmar presença/i })).toHaveLength(ainda ? 1 : 0);
    expect(evento.queryAllByText('Evento realizado')).toHaveLength(ainda ? 0 : 1);
  });

  it('o evento continua na lista depois de realizado, com o selo em texto', async () => {
    setClock(() => new Date(2026, 11, 14));
    renderPage();
    await findNatal();

    expect(within(natal()).getByText('Evento realizado')).toBeVisible();
    expect(within(natal()).getByRole('heading', { level: 2, name: 'Natal do Bosque' })).toBeInTheDocument();
  });

  it('o HTML pré-renderizado não traz o selo (sem data de hoje)', () => {
    setClock(() => new Date(2026, 11, 14));
    const html = renderToString(<MemoryRouter initialEntries={[path]}>{page()}</MemoryRouter>);

    expect(html).not.toContain('Evento realizado');
  });

  it('não tem violações de acessibilidade com o selo', async () => {
    setClock(() => new Date(2026, 11, 14));
    const { container } = renderPage();
    await findNatal();

    await expectNoA11yViolations(container);
  });
});

describe('Eventos: âncora por evento', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.clearAllMocks();
    delete Element.prototype.scrollIntoView;
  });

  it('foca a âncora só quando os dados chegam', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    let entregar;
    const lista = await services.getEventos();
    vi.mocked(services.getEventos).mockReturnValueOnce(new Promise((resolve) => (entregar = resolve)));
    renderPage(`${path}#${NATAL}`);

    await afterTimers();
    expect(document.body).toHaveFocus();
    await act(async () => entregar(lista));
    await afterTimers();
    expect(natal()).toHaveFocus();
  });

  it('leva a tela e o foco ao evento de /eventos#<slug>', async () => {
    // O jsdom não implementa scrollIntoView: cria o método e o espia; o afterEach restaura e remove.
    Element.prototype.scrollIntoView = () => {};
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
    renderPage(`${path}#${NATAL}`);

    await waitFor(() => expect(natal()).toHaveFocus());
    expect(scrollIntoView.mock.contexts[0]).toBe(natal());
  });

  it.each(['', '#nao-existe', '#conteudo', '#%E0%A4%A', `#${NATAL}-titulo`])(
    'não move o foco com o hash "%s"',
    async (hash) => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      renderPage(`${path}${hash}`);
      await afterTimers();
      expect(natal()).toBeInTheDocument();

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
    // Este teste usa a navegação real (userEvent + página carregada sob demanda), que trava com
    // relógio falso; por isso a espera aqui continua em tempo real, de 10 ms.
    await new Promise((resolve) => setTimeout(resolve, 10));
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
    link.focus();
    expect(natal()).not.toHaveFocus();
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
