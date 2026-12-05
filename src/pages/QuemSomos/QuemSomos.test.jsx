import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { quemSomos } from '../../content/quem-somos.js';
import { routes } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import QuemSomos, { path } from './QuemSomos.page.jsx';

const route = routes.find((item) => item.path === path);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <QuemSomos title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

describe('Página Quem somos', () => {
  it('corresponde a uma rota existente em routes.js', () => {
    expect(path).toBe('/quem-somos');
    expect(route).toBeDefined();
  });

  it('mostra o título da rota como h1 e define o título do documento', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Quem somos' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
  });

  it('explica que é uma iniciativa sem fins lucrativos da Associação para centralizar as atividades', () => {
    renderPage();

    expect(
      screen.getByText(
        /^Este site é uma iniciativa sem fins lucrativos da Associação de Moradores .* para centralizar as atividades do bairro\.$/,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/algumas dessas partes ainda estão em preparação/i)).toBeInTheDocument();
    for (const paragraph of quemSomos.paragraphs) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }
  });

  it('mostra a marca visível de texto provisório', () => {
    renderPage();

    expect(
      screen.getByText('Texto provisório: a versão definitiva será enviada pela Associação.'),
    ).toBeVisible();
  });

  it('não inventa fatos: o texto não traz números, datas, telefones, e-mails nem links', () => {
    const fullText = [quemSomos.lead, ...quemSomos.paragraphs].join(' ');

    expect(fullText).not.toMatch(/\d/);
    expect(fullText).not.toMatch(/@|https?:\/\//);
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();

    await expectNoA11yViolations(container);
  });
});
