import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { routes } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import GruposWhatsapp, { path } from './GruposWhatsapp.page.jsx';

const route = routes.find((item) => item.path === path);
const NOMES = ['Vigilância do Bosque', 'BM e BF só negócios'];

// Montado em partes para este arquivo não ser encontrado pela própria varredura.
const DOMINIO_DE_CONVITE = ['chat', 'whatsapp', 'com'].join('.');

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <GruposWhatsapp title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

describe('página Grupos de WhatsApp', () => {
  it('mostra o título da rota como h1 e define o título do documento', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Grupos de WhatsApp' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
  });

  it('avisa que é um exemplo e que os links virão em breve', () => {
    renderPage();

    expect(screen.getByText(/é um exemplo: os links dos grupos estarão disponíveis em breve/i)).toBeVisible();
  });

  it('mostra um cartão por grupo, com selo "Exemplo" e aviso', () => {
    renderPage();

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(NOMES);
    for (const card of screen.getAllByRole('listitem')) {
      expect(within(card).getByText('Exemplo')).toBeInTheDocument();
      expect(within(card).getByText('Link disponível em breve')).toBeInTheDocument();
    }
  });

  it('tem botões desabilitados, sem href, que dizem de qual grupo são', () => {
    renderPage();

    const buttons = screen.getAllByRole('button', { name: 'Entrar no grupo' });
    expect(buttons).toHaveLength(NOMES.length);
    buttons.forEach((button, index) => {
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveAttribute('type', 'button');
      expect(button).not.toHaveAttribute('href');
      expect(button).toHaveAccessibleDescription(`${NOMES[index]} Link disponível em breve`);
    });
  });

  it('não tem nenhum link', () => {
    const { container } = renderPage();

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(container.querySelector('[href]')).toBeNull();
  });

  it('clicar no botão não muda a página', async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    const before = container.innerHTML;

    await user.click(screen.getAllByRole('button')[0]);

    expect(container.innerHTML).toBe(before);
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();

    await expectNoA11yViolations(container);
  });
});

describe('links de convite do WhatsApp', () => {
  it('não aparecem em nenhum arquivo de src/', () => {
    const root = resolve('src');
    const files = readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name));

    expect(files.length).toBeGreaterThan(0);
    expect(
      files.filter((file) => readFileSync(file, 'utf8').toLowerCase().includes(DOMINIO_DE_CONVITE)),
    ).toEqual([]);
  });
});
