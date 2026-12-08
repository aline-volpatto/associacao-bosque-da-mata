import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ESPECIES_PET } from '../../lib/validation/schemas.js';
import { routes } from '../../routes.js';
import { getPets } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import EspacoPet, { path } from './EspacoPet.page.jsx';

// Mantém o serviço real e permite trocar a resposta em um teste.
vi.mock('../../services/index.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, getPets: vi.fn(real.getPets) };
});

const route = routes.find((item) => item.path === path);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <EspacoPet title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

const section = (name) => screen.findByRole('region', { name });
const linksIn = (element) =>
  within(element)
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')]);

describe('Página Espaço Pet', () => {
  beforeEach(() => vi.mocked(getPets).mockClear());

  it('mostra o título da rota como h1 e define o título do documento', async () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Espaço Pet' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
    await section('Perdidos');
  });

  it('separa os pets por situação, cada um com link para a própria página', async () => {
    renderPage();

    expect(linksIn(await section('Perdidos'))).toEqual([
      ['Cachorro perdido', '/espaco-pet/cachorro-perdido-exemplo'],
      ['Gato perdido', '/espaco-pet/gato-perdido-exemplo'],
    ]);
    expect(linksIn(await section('Para adoção'))).toEqual([
      ['Cachorro para adoção', '/espaco-pet/cachorro-adocao-exemplo'],
      ['Gato para adoção', '/espaco-pet/gato-adocao-exemplo'],
    ]);
  });

  it('marca cada cartão com o selo de exemplo e uma ilustração descrita', async () => {
    renderPage();
    await section('Perdidos');

    const cards = screen.getAllByRole('listitem');
    expect(cards).toHaveLength(4);
    for (const card of cards) {
      expect(within(card).getByText('Exemplo')).toBeVisible();
      expect(within(card).getByRole('img').getAttribute('alt')).toMatch(/^Ilustração de exemplo: /);
    }
  });

  it('tem link para registrar um pet', async () => {
    renderPage();
    await section('Perdidos');

    expect(screen.getByRole('link', { name: 'Registrar um pet' })).toHaveAttribute('href', '/espaco-pet/registrar');
  });

  it('avisa quando uma lista está vazia', async () => {
    vi.mocked(getPets).mockResolvedValueOnce([]);
    renderPage();

    expect(within(await section('Perdidos')).getByText('Nenhum pet nesta lista por enquanto.')).toBeVisible();
    expect(within(await section('Para adoção')).getByText('Nenhum pet nesta lista por enquanto.')).toBeVisible();
  });

  it('mostra erro acessível se os pets não puderem ser carregados', async () => {
    vi.mocked(getPets).mockRejectedValueOnce(new Error('falha'));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os pets.');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();
    await section('Perdidos');

    await expectNoA11yViolations(container);
  });
});

describe('dados de pets (Entrega 1)', () => {
  it('são todos exemplos, sem nome, contato, telefone nem endereço numerado', async () => {
    const pets = await getPets();
    expect(pets.length).toBeGreaterThan(0);
    expect(new Set(pets.map((pet) => pet.slug)).size).toBe(pets.length);

    for (const pet of pets) {
      expect(pet.exemplo).toBe(true);
      expect(pet.slug).toMatch(/^[a-z0-9-]+-exemplo$/);
      // Nenhum campo além dos previstos (nada de nome do pet, tutor ou contato).
      expect(Object.keys(pet).filter((key) => key !== 'local').sort()).toEqual(
        ['descricao', 'especie', 'exemplo', 'fotos', 'situacao', 'slug'],
      );
      expect(ESPECIES_PET.map(({ value }) => value)).toContain(pet.especie);
      expect([pet.especie, pet.descricao, pet.local ?? ''].join(' ')).not.toMatch(/\d|@|https?:|\brua\b/i);
      expect(pet.fotos.length).toBeGreaterThan(0);
      for (const { alt } of pet.fotos) expect(alt).toMatch(/^Ilustração de exemplo: /);
    }
  });

  it('só informam local para pets perdidos', async () => {
    for (const pet of await getPets()) {
      expect(Boolean(pet.local)).toBe(pet.situacao === 'perdido');
    }
  });
});
