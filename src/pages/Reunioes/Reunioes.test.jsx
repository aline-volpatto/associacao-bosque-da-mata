import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setClock } from '../../lib/date.js';
import { menuItems, routes } from '../../routes.js';
import * as services from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Reunioes, { path } from './Reunioes.page.jsx';

vi.mock('../../services/index.js', { spy: true });

const route = routes.find((item) => item.path === path);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Reunioes title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

const findProxima = () => screen.findByRole('region', { name: 'Próxima reunião' });
const findAnteriores = () => screen.findByRole('region', { name: 'Reuniões anteriores' });

describe('Página Reuniões e atas', () => {
  beforeEach(() => setClock(() => new Date('2026-12-08T12:00:00')));
  afterEach(() => {
    setClock();
    vi.clearAllMocks();
  });

  it('ainda mostra a reunião no próprio dia', async () => {
    setClock(() => new Date('2027-03-10T23:00:00'));
    renderPage();

    expect(within(await findProxima()).getByText('19h')).toBeInTheDocument();
  });

  it('depois da data, avisa que não há reunião marcada', async () => {
    setClock(() => new Date('2027-03-11T00:30:00'));
    renderPage();
    const proxima = within(await findProxima());

    expect(proxima.getByText('Ainda não há reunião marcada.')).toBeInTheDocument();
    expect(proxima.queryByText('19h')).not.toBeInTheDocument();
    expect(proxima.queryByText('Exemplo')).not.toBeInTheDocument();
  });

  it('está no menu, com o título como h1 e no documento', async () => {
    renderPage();

    expect(menuItems).toContainEqual({ label: 'Reuniões e atas', to: path, external: false });
    expect(screen.getByRole('heading', { level: 1, name: 'Reuniões e atas' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
    await findProxima();
  });

  it('avisa que está carregando até os dados chegarem', async () => {
    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent('Carregando reuniões');
    await findProxima();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('marca a próxima reunião como fictícia, com selo e texto', async () => {
    renderPage();
    const proxima = within(await findProxima());

    expect(proxima.getByText('Exemplo')).toBeInTheDocument();
    expect(proxima.getByText(/Esta reunião é fictícia/)).toBeInTheDocument();
  });

  it('mostra data, horário, pautas explicadas e quando o link aparece', async () => {
    renderPage();
    const proxima = within(await findProxima());

    expect(proxima.getByText('quarta-feira, 10 de março de 2027')).toBeInTheDocument();
    expect(proxima.getByText('19h')).toBeInTheDocument();
    const pautas = proxima.getAllByRole('listitem');
    expect(pautas).toHaveLength(3);
    pautas.forEach((pauta) => {
      expect(within(pauta).getByRole('heading', { level: 4 })).toBeInTheDocument();
      expect(pauta.querySelector('p')).not.toBeEmptyDOMElement();
    });
    expect(proxima.getByText(/ficará disponível aqui 30 minutos antes/)).toBeInTheDocument();
  });

  it('avisa que ainda não há reuniões anteriores registradas', async () => {
    renderPage();
    const anteriores = within(await findAnteriores());

    expect(anteriores.getByText(/gravação \(Meet\) e a ata/)).toBeInTheDocument();
    expect(anteriores.getByText('Ainda não há reuniões registradas.')).toBeInTheDocument();
  });

  it('reserva o lugar da gravação e da ata de cada reunião anterior', async () => {
    vi.mocked(services.getReunioes).mockResolvedValueOnce({
      proxima: null,
      anteriores: [{ slug: 'anterior', data: '2027-01-20' }],
    });
    renderPage();
    const anteriores = within(await findAnteriores());

    expect(screen.getByText('Ainda não há reunião marcada.')).toBeInTheDocument();
    expect(anteriores.getByRole('heading', { level: 3 })).toHaveTextContent('20 de janeiro de 2027');
    expect(anteriores.getByText('Gravação (Meet): em breve.')).toBeInTheDocument();
    expect(anteriores.getByText('Ata: em breve.')).toBeInTheDocument();
  });

  it('não tem link de reunião, na tela nem no código', async () => {
    renderPage();
    await findProxima();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();

    const fontes = [
      'src/data/reunioes.js',
      'src/pages/Reunioes/Reunioes.page.jsx',
      'src/pages/Reunioes/ProximaReuniao.jsx',
    ];
    fontes.forEach((arquivo) => {
      expect(readFileSync(resolve(arquivo), 'utf8')).not.toMatch(/https?:|meet\.google|www\./i);
    });
  });

  it('não leva a reunião de exemplo para Eventos, a fonte do Calendário', async () => {
    const { proxima } = await services.getReunioes();
    const eventos = await services.getEventos();

    expect(eventos.map((evento) => evento.data)).not.toContain(proxima.data);
    expect(eventos.map((evento) => evento.slug)).not.toContain(proxima.slug);
  });

  it('o serviço devolve cópias dos dados', async () => {
    const primeira = await services.getReunioes();
    primeira.proxima.pautas.length = 0;

    expect((await services.getReunioes()).proxima.pautas).toHaveLength(3);
  });

  it('avisa quando os dados não carregam', async () => {
    vi.mocked(services.getReunioes).mockRejectedValueOnce(new Error('falha'));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar as reuniões.',
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();
    await findProxima();

    await expectNoA11yViolations(container);
  });
});
