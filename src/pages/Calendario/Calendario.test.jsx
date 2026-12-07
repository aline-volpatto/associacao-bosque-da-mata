import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { setClock } from '../../lib/date.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Calendario, { path } from './Calendario.page.jsx';

function LocationProbe() {
  const { pathname, search } = useLocation();
  return <output data-testid="location">{`${pathname}${search}`}</output>;
}

function renderCalendario({ today, url = path } = {}) {
  if (today) setClock(() => new Date(today));
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Calendario title="Calendário" documentTitle="Calendário · teste" />
      <LocationProbe />
    </MemoryRouter>,
  );
}

const shownYear = () => screen.getByRole('heading', { level: 2 }).textContent;
const previousButton = () => screen.getByRole('button', { name: 'Ano anterior' });
const nextButton = () => screen.getByRole('button', { name: 'Próximo ano' });

describe('Página Calendário', () => {
  afterEach(() => setClock());

  it('fica na rota /calendario, com h1 e título da aba', () => {
    renderCalendario({ today: '2026-12-04T12:00:00' });
    expect(path).toBe('/calendario');
    expect(screen.getByRole('heading', { level: 1, name: 'Calendário' })).toBeInTheDocument();
    expect(document.title).toBe('Calendário · teste');
  });

  it('mostra os 12 meses do ano como tabelas com legenda de mês e ano', () => {
    renderCalendario({ today: '2026-12-04T12:00:00' });
    const tables = screen.getAllByRole('table');
    expect(tables).toHaveLength(12);
    expect(screen.getByRole('table', { name: 'Janeiro de 2026' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Dezembro de 2026' })).toBeInTheDocument();
  });

  it('cabeçalhos dos dias trazem o nome completo para leitores de tela, começando no domingo', () => {
    renderCalendario({ today: '2026-12-04T12:00:00' });
    const january = screen.getByRole('table', { name: 'Janeiro de 2026' });
    const headers = within(january).getAllByRole('columnheader');
    expect(headers.map((th) => th.textContent)).toEqual([
      'DomDomingo',
      'SegSegunda-feira',
      'TerTerça-feira',
      'QuaQuarta-feira',
      'QuiQuinta-feira',
      'SexSexta-feira',
      'SábSábado',
    ]);
    // 1º de janeiro de 2026 cai na quinta-feira (5ª coluna).
    const firstWeek = within(january).getAllByRole('row')[1];
    const cells = within(firstWeek).getAllByRole('cell');
    expect(cells[4]).toHaveTextContent('1');
    expect(cells[3]).toBeEmptyDOMElement();
  });

  it.each([
    ['2026-12-04T12:00:00', '2026'],
    ['2027-06-15T12:00:00', '2027'],
    ['2025-12-31T12:00:00', '2026'],
    ['2031-03-01T12:00:00', '2027'],
  ])('com hoje = %s, abre em %s', (today, expected) => {
    renderCalendario({ today });
    expect(shownYear()).toBe(expected);
  });

  it('respeita ?ano= válido na URL', () => {
    renderCalendario({ today: '2026-12-04T12:00:00', url: '/calendario?ano=2027' });
    expect(shownYear()).toBe('2027');
    expect(screen.getByRole('table', { name: 'Janeiro de 2027' })).toBeInTheDocument();
  });

  it.each(['2030', 'abc', '2025', ''])('ignora ?ano=%s e abre no ano inicial', (value) => {
    renderCalendario({ today: '2027-02-10T12:00:00', url: `/calendario?ano=${value}` });
    expect(shownYear()).toBe('2027');
  });

  it('troca de ano pelos botões e reflete o ano na URL', async () => {
    const user = userEvent.setup();
    renderCalendario({ today: '2026-12-04T12:00:00' });

    await user.click(nextButton());
    expect(shownYear()).toBe('2027');
    expect(screen.getByTestId('location')).toHaveTextContent('/calendario?ano=2027');
    expect(screen.getByRole('table', { name: 'Março de 2027' })).toBeInTheDocument();

    await user.click(previousButton());
    expect(shownYear()).toBe('2026');
    expect(screen.getByTestId('location')).toHaveTextContent('/calendario?ano=2026');
  });

  it('desabilita os botões nos limites do intervalo', async () => {
    const user = userEvent.setup();
    renderCalendario({ today: '2026-12-04T12:00:00' });
    expect(previousButton()).toBeDisabled();
    expect(nextButton()).toBeEnabled();

    await user.click(nextButton());
    expect(previousButton()).toBeEnabled();
    expect(nextButton()).toBeDisabled();
  });

  it('mantém o foco num botão habilitado quando o clicado fica desabilitado', async () => {
    const user = userEvent.setup();
    renderCalendario({ today: '2026-12-04T12:00:00' });

    await user.click(nextButton());
    expect(nextButton()).toBeDisabled();
    expect(document.activeElement).toBe(previousButton());

    await user.click(previousButton());
    expect(previousButton()).toBeDisabled();
    expect(document.activeElement).toBe(nextButton());
  });

  it('marca só o dia de hoje, com aria-current e a palavra "hoje"', () => {
    renderCalendario({ today: '2026-12-04T12:00:00' });
    const december = screen.getByRole('table', { name: 'Dezembro de 2026' });
    const marked = document.querySelectorAll('[aria-current="date"]');
    expect(marked).toHaveLength(1);
    expect(december).toContainElement(marked[0]);
    expect(marked[0]).toHaveTextContent('4hoje');
    // O rótulo "hoje" é só visual: o aria-current já anuncia o dia aos leitores de tela.
    expect(within(marked[0]).getByText('hoje')).toHaveAttribute('aria-hidden', 'true');
  });

  it('não marca nenhum dia quando hoje está em outro ano', () => {
    renderCalendario({ today: '2026-12-04T12:00:00', url: '/calendario?ano=2027' });
    expect(document.querySelectorAll('[aria-current="date"]')).toHaveLength(0);
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderCalendario({ today: '2026-12-04T12:00:00' });
    await expectNoA11yViolations(container);
  });

  describe('pré-renderização e hidratação', () => {
    function page() {
      return (
        <MemoryRouter initialEntries={[path]}>
          <Calendario title="Calendário" documentTitle="Calendário · teste" />
        </MemoryRouter>
      );
    }

    async function hydrate(today) {
      setClock(() => new Date(today));
      const html = renderToString(page());
      const container = document.createElement('div');
      container.innerHTML = html;
      document.body.append(container);

      const recoverableErrors = [];
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      let root;
      await act(async () => {
        root = hydrateRoot(container, page(), {
          onRecoverableError: (error) => recoverableErrors.push(error),
        });
      });
      const cleanup = () => {
        act(() => root.unmount());
        container.remove();
        consoleError.mockRestore();
      };
      return { html, container, recoverableErrors, consoleError, cleanup };
    }

    it('o HTML do servidor não marca dia nenhum e abre no primeiro ano', () => {
      setClock(() => new Date('2027-06-15T12:00:00'));
      const container = document.createElement('div');
      container.innerHTML = renderToString(page());
      expect(container.querySelector('[aria-current]')).toBeNull();
      expect(container.querySelector('caption')).toHaveTextContent('Janeiro de 2026');
    });

    it('hidrata sem erros e então marca o dia de hoje', async () => {
      const { container, recoverableErrors, consoleError, cleanup } = await hydrate(
        '2026-12-04T12:00:00',
      );
      expect(recoverableErrors).toEqual([]);
      expect(consoleError).not.toHaveBeenCalled();
      const marked = container.querySelectorAll('[aria-current="date"]');
      expect(marked).toHaveLength(1);
      expect(within(container).getByRole('table', { name: 'Dezembro de 2026' })).toContainElement(
        marked[0],
      );
      cleanup();
    });

    it('hidrata sem erros e então passa para o ano de hoje (2027)', async () => {
      const { container, recoverableErrors, consoleError, cleanup } = await hydrate(
        '2027-06-15T12:00:00',
      );
      expect(recoverableErrors).toEqual([]);
      expect(consoleError).not.toHaveBeenCalled();
      expect(within(container).getByRole('heading', { level: 2 })).toHaveTextContent('2027');
      expect(container.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
      cleanup();
    });
  });
});
