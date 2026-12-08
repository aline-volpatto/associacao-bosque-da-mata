import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { setClock } from '../../lib/date.js';
import { getEventos, getFeriados } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Eventos from '../Eventos/Eventos.page.jsx';
import Calendario from './Calendario.page.jsx';

// Os serviços reais por padrão; alguns testes trocam a resposta uma única vez.
vi.mock('../../services/index.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, getEventos: vi.fn(real.getEventos), getFeriados: vi.fn(real.getFeriados) };
});

function renderCalendario(ano = 2026) {
  return render(
    <MemoryRouter initialEntries={[`/calendario?ano=${ano}`]}>
      <Routes>
        <Route
          path="/calendario"
          element={<Calendario title="Calendário" documentTitle="Calendário · teste" />}
        />
        <Route path="/eventos" element={<Eventos title="Eventos" documentTitle="Eventos · teste" />} />
      </Routes>
    </MemoryRouter>,
  );
}

const loaded = () => screen.findByRole('list', { name: 'Datas de Dezembro de 2026' });
const month = (name) => screen.getByRole('table', { name });
const eventLinks = () =>
  screen.queryAllByRole('link').filter((link) => link.getAttribute('href').startsWith('/eventos'));

describe('Calendário: feriados e eventos', () => {
  beforeEach(() => setClock(() => new Date('2026-12-04T12:00:00')));
  afterEach(() => setClock());

  it('o Natal do Bosque é um link em 13/12/2026', async () => {
    renderCalendario();
    await loaded();
    const link = within(month('Dezembro de 2026')).getByRole('link', {
      name: /^13.*evento: Natal do Bosque$/,
    });
    expect(link).toHaveAttribute('href', '/eventos#natal-do-bosque-2026');
  });

  it('o clique no dia leva ao evento na página Eventos', async () => {
    const user = userEvent.setup();
    renderCalendario();
    await loaded();
    await user.click(within(month('Dezembro de 2026')).getByRole('link'));
    expect(await screen.findByRole('article', { name: 'Natal do Bosque' })).toHaveAttribute(
      'id',
      'natal-do-bosque-2026',
    );
  });

  it('espelho: todo evento é link no calendário e todo link existe em Eventos', async () => {
    const eventos = await getEventos();
    const hrefs = new Set();
    for (const ano of [2026, 2027]) {
      const { unmount } = renderCalendario(ano);
      await screen.findByRole('list', { name: `Datas de Janeiro de ${ano}` });
      eventLinks().forEach((link) => hrefs.add(link.getAttribute('href')));
      unmount();
    }
    expect([...hrefs].sort()).toEqual(eventos.map(({ slug }) => `/eventos#${slug}`).sort());

    render(
      <MemoryRouter>
        <Eventos title="Eventos" documentTitle="Eventos · teste" />
      </MemoryRouter>,
    );
    const ids = (await screen.findAllByRole('article')).map((article) => `/eventos#${article.id}`);
    for (const href of hrefs) expect(ids).toContain(href);
  });

  it.each([2026, 2027])('marca todos os feriados de %i, com texto e sem link', async (ano) => {
    renderCalendario(ano);
    await screen.findByRole('list', { name: `Datas de Janeiro de ${ano}` });
    const feriados = await getFeriados(ano);

    const cells = document.querySelectorAll('.calendar-month__day--holiday');
    expect(cells).toHaveLength(feriados.length);
    cells.forEach((cell) => {
      expect(within(cell).getByText('fer.')).toBeInTheDocument();
      expect(within(cell).queryByRole('link')).toBeNull();
    });

    const items = screen
      .getAllByRole('list', { name: /^Datas de/ })
      .flatMap((list) => within(list).getAllByRole('listitem'))
      .filter((item) => item.textContent.includes('(feriado '));
    expect(items.map((item) => item.textContent)).toEqual(
      feriados.map(
        ({ data, nome, esfera }) => `Dia ${Number(data.slice(8))}: ${nome} (feriado ${esfera})`,
      ),
    );
    items.forEach((item) => expect(within(item).queryByRole('link')).toBeNull());
  });

  it('tem legenda que explica as marcas sem depender de cor', () => {
    renderCalendario();
    const legend = screen.getByRole('list', { name: 'Legenda do calendário' });
    expect(legend).toHaveTextContent('fer.Feriado (contorno tracejado)');
    expect(legend).toHaveTextContent('eventoEvento (contorno contínuo)');
  });

  it('num dia com hoje, feriado e dois eventos, mostra tudo e um link para cada evento', async () => {
    const evento = (slug, titulo) => ({ slug, titulo, data: '2026-12-25', hora: '10:00' });
    getEventos.mockResolvedValueOnce([evento('teste-a', 'Teste A'), evento('teste-b', 'Teste B')]);
    setClock(() => new Date('2026-12-25T12:00:00'));
    renderCalendario();
    const list = await loaded();

    const cell = document.querySelector('[aria-current="date"]');
    expect(cell).toHaveTextContent('25hojefer., feriado: Natalevento, evento: Teste A, Teste B');
    expect(within(cell).getByRole('link')).toHaveAttribute('href', '/eventos#teste-a');
    const hrefs = within(list)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(['/eventos#teste-a', '/eventos#teste-b']);
  });

  it('avisa quando os dados não carregam e mantém o calendário', async () => {
    getFeriados.mockRejectedValueOnce(new Error('falha'));
    renderCalendario();
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar');
    expect(screen.getAllByRole('table')).toHaveLength(12);
  });

  it('não tem violações de acessibilidade com as datas carregadas', async () => {
    const { container } = renderCalendario();
    await loaded();
    await expectNoA11yViolations(container);
  });
});
