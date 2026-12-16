import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { routes } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Privacidade, { path } from './Privacidade.page.jsx';

const route = routes.find((item) => item.path === path);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Privacidade title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

describe('página Política de privacidade', () => {
  it('usa uma rota registrada e define o título', () => {
    renderPage();
    expect(route).toBeDefined();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Política de privacidade' }),
    ).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
  });

  it('marca o texto como provisório', () => {
    renderPage();
    expect(screen.getByRole('note')).toHaveTextContent(/Texto provisório.*aprovação da responsável/);
  });

  it('cobre os pontos exigidos', () => {
    const { container } = renderPage();
    const text = container.textContent.replace(/\s+/g, ' ');
    expect(text).toMatch(/Não pedimos o seu CPF/);
    expect(text).toMatch(/fora do Brasil/);
    expect(text).toMatch(/apagado depois da conferência/);
    expect(text).toMatch(/30 dias/);
    expect(text).toMatch(/excluir a sua própria conta/);
    expect(text).toMatch(/Lei nº 13\.709\/2018/);
    expect(text).toMatch(/A associação não lê a sua senha/);
  });

  it('não inventa contato: só o aviso "em breve"', () => {
    const { container } = renderPage();
    expect(screen.getByText(/Contato da associação: em breve/)).toBeInTheDocument();
    expect(container.querySelector('a[href^="mailto:"], a[href^="tel:"]')).toBeNull();
    expect(container.textContent).not.toMatch(/CNPJ\s*:?\s*\d|@/);
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();
    await expectNoA11yViolations(container);
  });
});
