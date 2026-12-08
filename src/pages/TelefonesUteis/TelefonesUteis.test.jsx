import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { telefones } from '../../data/telefones.js';
import { routes } from '../../routes.js';
import { getTelefones } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import { formatNumber, telHref } from './format.js';
import TelefonesUteis, { path } from './TelefonesUteis.page.jsx';

vi.mock('../../services/index.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, getTelefones: vi.fn(actual.getTelefones) };
});

const route = routes.find((item) => item.path === path);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <TelefonesUteis title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

const callLinks = () => screen.findAllByRole('link', { name: /^Ligar para / });

describe('Página Telefones úteis', () => {
  beforeEach(() => {
    vi.mocked(getTelefones).mockClear();
  });

  it('mostra o título da rota como h1 e define o título do documento', async () => {
    renderPage();
    await callLinks();

    expect(screen.getByRole('heading', { level: 1, name: 'Telefones úteis' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
  });

  it('apresenta a lista como códigos nacionais e serviços de Tijucas/SC', async () => {
    renderPage();
    await callLinks();

    expect(screen.getByText('Códigos nacionais e serviços de Tijucas/SC.')).toBeInTheDocument();
  });

  it('lê os dados pelo serviço e mostra um link tel: com nome acessível para cada número', async () => {
    renderPage();
    const links = await callLinks();

    expect(getTelefones).toHaveBeenCalled();
    expect(links).toHaveLength(telefones.length);
    for (const { servico, numero } of telefones) {
      const link = screen.getByRole('link', {
        name: `Ligar para ${servico}: ${formatNumber(numero)}`,
      });
      expect(link).toHaveAttribute('href', telHref(numero));
    }
  });

  it('formata e disca códigos curtos, fixos e 0800', async () => {
    renderPage();
    const hrefs = (await callLinks()).map((link) => link.getAttribute('href'));

    expect(hrefs).toEqual(
      expect.arrayContaining(['tel:190', 'tel:115', 'tel:+554832634065', 'tel:08000480196']),
    );
    expect(screen.getByText('(48) 3263-4065')).toBeInTheDocument();
    expect(screen.getByText('0800 048 0196')).toBeInTheDocument();
  });

  it('mostra só o serviço, o número e o botão de ligar em cada item', async () => {
    renderPage();
    await callLinks();
    const items = screen.getAllByRole('listitem');

    expect(items).toHaveLength(telefones.length);
    telefones.forEach(({ servico, numero }, index) => {
      expect(items[index].textContent).toBe(`${servico}${formatNumber(numero)}Ligar`);
      expect(within(items[index]).getAllByRole('link')).toHaveLength(1);
    });
  });

  it('não mostra fonte, link da fonte nem data de verificação', async () => {
    const { container } = renderPage();
    await callLinks();

    expect(container).not.toHaveTextContent(/fonte|verifica|\d{2}\/\d{2}\/\d{4}/i);
    expect(container.querySelector('a:not([href^="tel:"]), time')).toBeNull();
  });

  it('agrupa por categoria, na ordem dos dados', async () => {
    renderPage();
    await callLinks();

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Emergência',
      'Saúde',
      'Serviços',
    ]);
  });

  it('avisa quando a lista não carrega', async () => {
    vi.mocked(getTelefones).mockRejectedValueOnce(new Error('falha'));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar os telefones.',
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();
    await callLinks();

    await expectNoA11yViolations(container);
  });
});
