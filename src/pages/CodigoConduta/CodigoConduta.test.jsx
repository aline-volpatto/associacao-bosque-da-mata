import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { routes } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import CodigoConduta, { path } from './CodigoConduta.page.jsx';

const route = routes.find((item) => item.path === path);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <CodigoConduta title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

describe('página Código de conduta', () => {
  it('usa uma rota registrada', () => {
    expect(route).toBeDefined();
  });

  it('mostra o título da rota e define o título do documento', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Código de conduta' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
  });

  it('avisa que o código de conduta será publicado em breve', () => {
    renderPage();
    expect(screen.getByText(/em breve/i)).toBeInTheDocument();
  });

  it('não apresenta regras: só o título, o aviso e o link de volta', () => {
    const { container } = renderPage();
    expect(container.querySelectorAll('ol, ul, li, h2, h3, table')).toHaveLength(0);
    expect(container.querySelectorAll('p')).toHaveLength(2);
  });

  it('oferece link de volta para o início', () => {
    renderPage();
    expect(screen.getByRole('link', { name: 'Voltar para o início' })).toHaveAttribute('href', '/');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();
    await expectNoA11yViolations(container);
  });
});
