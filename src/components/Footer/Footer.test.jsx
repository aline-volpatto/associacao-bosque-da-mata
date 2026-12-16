import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Footer from './Footer.jsx';

const renderFooter = () =>
  render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );

describe('Footer', () => {
  it('é a região de rodapé (contentinfo) da página', () => {
    renderFooter();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('mostra o crédito e o aviso de contato, sem inventar contato oficial', () => {
    renderFooter();
    const footer = screen.getByRole('contentinfo');

    expect(within(footer).getByText('Desenvolvido por Aline Volpatto © 2026')).toBeInTheDocument();
    expect(within(footer).getByText('Contato da associação em breve')).toBeInTheDocument();
    expect(footer.querySelector('a[href^="mailto:"], a[href^="tel:"]')).toBeNull();
  });

  it('mostra o ano do copyright uma única vez, na linha do crédito', () => {
    renderFooter();

    expect(screen.getByRole('contentinfo').textContent.match(/©/g)).toHaveLength(1);
  });

  it.each([
    ['GitHub de Aline Volpatto (abre em nova aba)', 'https://github.com/aline-volpatto'],
    [
      'Portfólio de Aline Volpatto (abre em nova aba)',
      'https://portfolio-aline-volpatto.netlify.app/',
    ],
  ])('tem o link "%s" com a URL exata, aberto com segurança em nova aba', (name, href) => {
    renderFooter();
    const link = screen.getByRole('link', { name });

    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('tem o link para a política de privacidade', () => {
    renderFooter();
    expect(screen.getByRole('link', { name: 'Política de privacidade' })).toHaveAttribute(
      'href',
      '/privacidade',
    );
  });

  it('tem só os dois links externos, com ícones ocultos dos leitores de tela', () => {
    renderFooter();
    const links = screen.getAllByRole('link').filter((link) => link.target === '_blank');

    expect(links).toHaveLength(2);
    links.forEach((link) => {
      const icon = link.querySelector('svg');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(icon).toHaveAttribute('focusable', 'false');
    });
  });

  it('não usa estilos inline (bloqueados pela CSP)', () => {
    const { container } = renderFooter();
    expect(container.querySelector('[style]')).toBeNull();
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderFooter();
    await expectNoA11yViolations(container);
  });
});
