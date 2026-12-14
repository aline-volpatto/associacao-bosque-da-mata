import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Header from './Header.jsx';

function renderAt(path = '/quem-somos') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Header />
    </MemoryRouter>,
  );
}

const getHomeLink = () => screen.getByRole('link', { name: /Bosque da Mata/ });
const getMemberLink = () => screen.getByRole('link', { name: 'Área do morador' });

describe('Header', () => {
  it('o nome do link do logo contém o texto visível, sem aria-label (WCAG 2.5.3)', () => {
    renderAt();
    const homeLink = getHomeLink();
    expect(homeLink).not.toHaveAttribute('aria-label');
    const visibleText = homeLink.querySelector('.brand').textContent.replace(/\s+/g, ' ').trim();
    expect(visibleText).toBe('Parque Residencial Bosque da Mata Associação de Moradores');
    expect(homeLink).toHaveAccessibleName(expect.stringContaining(visibleText));
  });

  it('é o landmark banner da página', () => {
    renderAt();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('mostra o logo do Bosque da Mata com "Associação de Moradores", como link para o Início', () => {
    renderAt();
    const homeLink = getHomeLink();
    expect(homeLink).toHaveAttribute('href', '/');
    expect(homeLink).toHaveAccessibleName(
      'Parque Residencial Bosque da Mata Associação de Moradores, página inicial',
    );
    expect(within(homeLink).getByText('Mata', { exact: false })).toHaveClass('brand__name');
    expect(within(homeLink).getByText('Parque Residencial')).toHaveClass('brand__kicker');
    const association = within(homeLink).getByText('Associação de Moradores');
    expect(association).toHaveClass('brand__association');
    expect(association.parentElement).toHaveClass('brand');
    expect(homeLink).not.toHaveTextContent('Lista de produtos e serviços');

    const treeMark = homeLink.querySelector('svg.brand__mark');
    expect(treeMark).toHaveAttribute('aria-hidden', 'true');
    expect(treeMark).toHaveAttribute('viewBox', '0 0 100 100');
  });

  it('o logo não usa estilos inline (a CSP bloqueia)', () => {
    const { container } = renderAt();
    expect(container.querySelector('[style]')).toBeNull();
  });

  it('tem o link "Área do morador" para a tela de login', () => {
    renderAt();
    const memberLink = getMemberLink();
    expect(memberLink).toHaveAttribute('href', '/area-do-morador');
    expect(memberLink).not.toHaveAttribute('aria-current');
  });

  it('marca "Área do morador" como página atual quando o visitante está nela', () => {
    renderAt('/area-do-morador');
    expect(getMemberLink()).toHaveAttribute('aria-current', 'page');
  });

  it('tem o botão de tema', () => {
    renderAt();
    expect(screen.getByRole('button', { name: 'Tema escuro' })).toBeInTheDocument();
  });

  it('tem o botão do menu', () => {
    renderAt();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderAt();
    await expectNoA11yViolations(container);
  });
});
