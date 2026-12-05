import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { inicio } from '../../content/inicio.js';
import { routes } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Inicio, { path } from './Inicio.page.jsx';

const rotaInicio = routes.find((route) => route.path === '/');

function renderInicio() {
  return render(
    <MemoryRouter>
      <Inicio title={rotaInicio.title} documentTitle={rotaInicio.documentTitle} />
    </MemoryRouter>,
  );
}

describe('Página Início', () => {
  it('declara o path da rota do Início', () => {
    expect(path).toBe('/');
  });

  it('mostra o título do desenho e o título do documento da rota', () => {
    renderInicio();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Associação Moradores Bosque da Mata' }),
    ).toBeInTheDocument();
    expect(document.title).toBe(rotaInicio.documentTitle);
  });

  it('mostra a apresentação com o selo visível de texto provisório', () => {
    renderInicio();
    const selo = screen.getByText('Texto provisório:');
    expect(selo).toBeVisible();
    expect(selo.closest('p')).toHaveTextContent(
      /^Texto provisório: o texto definitivo ainda será definido\.$/,
    );
    inicio.paragrafos.forEach((paragrafo) => {
      expect(screen.getByText(paragrafo)).toBeInTheDocument();
    });
  });

  it('não traz datas nem números no texto provisório (nenhum fato inventado)', () => {
    inicio.paragrafos.forEach((paragrafo) => expect(paragrafo).not.toMatch(/\d/));
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderInicio();
    await expectNoA11yViolations(container);
  });
});
