import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expectNoA11yViolations } from '../../test/a11y.js';
import ProfessionalCard from './ProfessionalCard.jsx';
import { WHATSAPP_MESSAGE } from './whatsappMessage.js';

// Dados fictícios: DDD 11 com números repetidos.
const professional = {
  id: '1',
  nome: 'Exemplo Um',
  descricao: 'Descrição de exemplo',
  categorias: [{ nome: 'Bolos', slug: 'bolos' }],
  telefones: ['11999999999', '1133333333'],
  temWhatsApp: true,
};

const renderCard = (changes) =>
  render(
    <MemoryRouter>
      <ul>
        <ProfessionalCard professional={{ ...professional, ...changes }} />
      </ul>
    </MemoryRouter>,
  );

const whatsAppLinks = () => screen.queryAllByRole('link', { name: /^WhatsApp/ });

describe('ProfessionalCard', () => {
  it('mostra nome, categorias, descrição e todos os telefones', () => {
    renderCard();
    expect(screen.getByRole('heading', { level: 2, name: 'Exemplo Um' })).toBeInTheDocument();
    expect(screen.getByText('Bolos · Descrição de exemplo')).toBeInTheDocument();
    expect(screen.getByText('(11) 99999-9999')).toBeInTheDocument();
    expect(screen.getByText('(11) 3333-3333')).toBeInTheDocument();
  });

  it('o nome leva à página do profissional', () => {
    renderCard();
    expect(screen.getByRole('link', { name: 'Exemplo Um' })).toHaveAttribute('href', '/servicos-do-bosque/profissional/1');
  });

  it('tem link de ligação para cada telefone, com o nome no rótulo', () => {
    renderCard();
    expect(screen.getByRole('link', { name: 'Ligar para Exemplo Um, (11) 99999-9999' })).toHaveAttribute(
      'href',
      'tel:+5511999999999',
    );
    expect(screen.getByRole('link', { name: 'Ligar para Exemplo Um, (11) 3333-3333' })).toHaveAttribute(
      'href',
      'tel:+551133333333',
    );
  });

  it('oferece WhatsApp só no celular, em nova aba, com rel seguro e a mensagem da origem', () => {
    renderCard();
    const [link, ...others] = whatsAppLinks();
    expect(others).toEqual([]);
    expect(link).toHaveAccessibleName('WhatsApp de Exemplo Um, (11) 99999-9999 (abre em nova aba)');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    const url = new URL(link.getAttribute('href'));
    expect(url.origin + url.pathname).toBe('https://wa.me/5511999999999');
    expect(url.searchParams.get('text')).toBe(WHATSAPP_MESSAGE);
    expect(WHATSAPP_MESSAGE).toBe('Olá! Encontrei seu contato na lista de produtos e serviços do Bosque da Mata.');
  });

  it('não oferece WhatsApp quando o cadastro diz que não tem', () => {
    renderCard({ temWhatsApp: false });
    expect(whatsAppLinks()).toEqual([]);
    expect(screen.getAllByRole('link', { name: /^Ligar/ })).toHaveLength(2);
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderCard();
    await expectNoA11yViolations(container);
  });
});
