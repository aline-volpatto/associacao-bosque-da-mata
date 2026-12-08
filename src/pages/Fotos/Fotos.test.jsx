import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { routes } from '../../routes.js';
import { getEventos } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Fotos, { path } from './Fotos.page.jsx';

vi.mock('../../services/index.js', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, getEventos: vi.fn(original.getEventos) };
});

const route = routes.find((item) => item.path === path);

function page() {
  return (
    <MemoryRouter initialEntries={[path]}>
      <Fotos title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>
  );
}

const eventLink = () => screen.findByRole('link', { name: 'Natal do Bosque' });

describe('página Fotos', () => {
  it('usa a rota registrada, com h1 e título da aba', async () => {
    render(page());
    expect(screen.getByRole('heading', { level: 1, name: 'Fotos' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
    await eventLink();
  });

  it('mostra o Natal do Bosque como link sem href e com aria-disabled', async () => {
    render(page());
    const link = await eventLink();
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
  });

  it('recebe foco pelo teclado, mantendo o estado indisponível e a descrição', async () => {
    const user = userEvent.setup();
    render(page());
    const link = await eventLink();

    await user.tab();

    expect(link).toHaveFocus();
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAccessibleDescription('As fotos estarão disponíveis após o evento.');
  });


  it('explica que as fotos estarão disponíveis após o evento', async () => {
    render(page());
    expect(await eventLink()).toHaveAccessibleDescription(
      'As fotos estarão disponíveis após o evento.',
    );
  });

  it('não tem álbuns, imagens, busca nem outros links', async () => {
    const { container } = render(page());
    await eventLink();
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(container.querySelector('img, input, button, [href]')).toBeNull();
  });

  it('avisa quando não consegue carregar os eventos', async () => {
    getEventos.mockRejectedValueOnce(new Error('falha'));
    render(page());
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar os eventos.',
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('na pré-renderização, mostra o título, a explicação e o estado de carregamento', () => {
    const html = renderToString(page());
    expect(html).toContain('Fotos</h1>');
    expect(html).toContain('As fotos estarão disponíveis após o evento.');
    expect(html).toContain('Carregando eventos…');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(page());
    await eventLink();
    await expectNoA11yViolations(container);
  });
});
