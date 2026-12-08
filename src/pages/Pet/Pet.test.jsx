import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getPets as getPetsForPrerender } from '../../entry-server.jsx';
import { documentTitleFor, notFoundRoute, routes } from '../../routes.js';
import { getPet, getPets } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Pet, { path } from './Pet.page.jsx';

// Mantém o serviço real e permite trocar a resposta em um teste.
vi.mock('../../services/index.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, getPet: vi.fn(real.getPet) };
});

const route = routes.find((item) => item.path === path);
const NOTICE = 'Exemplo: na versão final, isto avisará o tutor pela plataforma. Nenhum aviso foi enviado.';
const PETS = [
  ['cachorro-perdido-exemplo', 'Cachorro perdido', 'Cachorro'],
  ['gato-perdido-exemplo', 'Gato perdido', 'Gato'],
  ['cachorro-adocao-exemplo', 'Cachorro para adoção', 'Cachorro'],
  ['gato-adocao-exemplo', 'Gato para adoção', 'Gato'],
];

function renderPet(slug) {
  return render(
    <MemoryRouter initialEntries={[`/espaco-pet/${slug}`]}>
      <Routes>
        <Route path={path} element={<Pet title={route.title} documentTitle={route.documentTitle} />} />
      </Routes>
    </MemoryRouter>,
  );
}

const heading = (name) => screen.findByRole('heading', { level: 1, name });
const foundButton = () => screen.queryByRole('button', { name: 'Achei esse pet' });

describe('Página do pet', () => {
  beforeEach(() => vi.mocked(getPet).mockClear());
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each(PETS)('%s: título próprio, espécie, selo, fotos descritas e volta para a lista', async (slug, name, especie) => {
    renderPet(slug);

    await heading(name);
    await waitFor(() => expect(document.title).toBe(documentTitleFor(name)));
    expect(screen.getByText(`Espécie: ${especie}`)).toBeVisible();
    expect(screen.getByText('Exemplo')).toBeVisible();

    const pet = await getPet(slug);
    expect(screen.getByText(pet.descricao)).toBeVisible();
    const images = within(screen.getByRole('list', { name: 'Fotos' })).getAllByRole('img');
    expect(images.map((image) => image.getAttribute('alt'))).toEqual(pet.fotos.map(({ alt }) => alt));
    expect(screen.getByRole('link', { name: 'Voltar ao Espaço Pet' })).toHaveAttribute('href', '/espaco-pet');
  });

  it('só o pet perdido tem o local e o botão "Achei esse pet"', async () => {
    const { unmount } = renderPet('gato-perdido-exemplo');
    await heading('Gato perdido');
    expect(foundButton()).toBeInTheDocument();
    expect(screen.getByText(/^Visto pela última vez: /)).toBeVisible();
    unmount();

    renderPet('gato-adocao-exemplo');
    await heading('Gato para adoção');
    expect(foundButton()).not.toBeInTheDocument();
    expect(screen.queryByText(/^Visto pela última vez: /)).not.toBeInTheDocument();
  });

  it('o clique anuncia o aviso de exemplo, sem rede nem armazenamento', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const storage = vi.spyOn(Storage.prototype, 'setItem');

    renderPet('cachorro-perdido-exemplo');
    await heading('Cachorro perdido');
    const region = screen.getByRole('status');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toBeEmptyDOMElement();

    await user.click(foundButton());

    expect(region).toHaveTextContent(NOTICE);
    for (const spy of [fetchSpy, xhr, storage]) expect(spy).not.toHaveBeenCalled();
  });

  it('mostra a página 404 para um slug que não existe', async () => {
    renderPet('nao-existe');

    await heading(notFoundRoute.title);
    await waitFor(() => expect(document.title).toBe(notFoundRoute.documentTitle));
    expect(foundButton()).not.toBeInTheDocument();
  });

  it('mostra erro acessível se o pet não puder ser carregado', async () => {
    vi.mocked(getPet).mockRejectedValueOnce(new Error('falha'));
    renderPet('gato-perdido-exemplo');

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar este pet.');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it.each([
    ['cachorro-perdido-exemplo', 'Cachorro perdido'],
    ['gato-adocao-exemplo', 'Gato para adoção'],
    ['nao-existe', notFoundRoute.title],
  ])('%s não tem violações de acessibilidade', async (slug, name) => {
    const { container } = renderPet(slug);
    await heading(name);

    await expectNoA11yViolations(container);
  });

  it('entrega à pré-renderização um <title> próprio para cada pet', async () => {
    const pages = await getPetsForPrerender();

    expect(pages.map(({ slug }) => slug)).toEqual((await getPets()).map(({ slug }) => slug));
    expect(pages.map(({ documentTitle }) => documentTitle)).toEqual(PETS.map(([, name]) => documentTitleFor(name)));
  });
});
