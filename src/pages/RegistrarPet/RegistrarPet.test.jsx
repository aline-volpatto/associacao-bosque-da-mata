import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { petSchema } from '../../lib/validation/schemas.js';
import { routes } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import RegistrarPet, { path } from './RegistrarPet.page.jsx';

const route = routes.find((item) => item.path === path);

const SENT_MESSAGE =
  'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado.';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <RegistrarPet title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

const situacao = () => screen.getByRole('combobox', { name: /^Situação/ });
const especie = () => screen.getByRole('combobox', { name: /^Espécie/ });
const descricao = () => screen.getByRole('textbox', { name: /^Descrição/ });
const local = () => screen.queryByRole('textbox', { name: /^Local onde foi visto/ });
const fotos = () => screen.getByLabelText(/^Fotos/, { selector: 'input' });
const submitButton = () => screen.getByRole('button', { name: 'ENVIAR' });
const summaryTargets = () =>
  within(screen.getByRole('group', { name: 'Corrija os campos abaixo para continuar' }))
    .getAllByRole('link')
    .map((link) => link.getAttribute('href'));

const photo = (name = 'pet.jpg', type = 'image/jpeg') => new File(['x'], name, { type });

async function fillValidForm(user, situation = 'Perdido') {
  await user.selectOptions(situacao(), situation);
  await user.selectOptions(especie(), 'Gato');
  await user.type(descricao(), 'Pelo claro e coleira verde.');
  if (local()) await user.type(local(), 'perto da praça');
}

describe('Página Registrar pet', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('mostra o título, o aviso de exemplo e o link de volta', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Registrar pet' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
    expect(screen.getByText(/Nenhum dado é enviado nem guardado/)).toBeVisible();
    expect(screen.getByRole('form', { name: 'Registrar pet' })).toHaveAccessibleDescription(/é um exemplo/);
    expect(screen.getByRole('link', { name: 'Voltar ao Espaço Pet' })).toHaveAttribute('href', '/espaco-pet');
  });

  it('não permite envio nativo e desliga o preenchimento automático', () => {
    renderPage();
    const form = screen.getByRole('form', { name: 'Registrar pet' });

    expect(form).toHaveAttribute('method', 'dialog');
    expect(form).not.toHaveAttribute('action');
    expect(form).toHaveAttribute('autocomplete', 'off');
  });

  it('só mostra o local para pet perdido e o esvazia ao trocar a situação', async () => {
    const user = userEvent.setup();
    renderPage();
    expect(local()).toBeNull();

    await user.selectOptions(situacao(), 'Perdido');
    await user.type(local(), 'perto da praça');
    await user.selectOptions(situacao(), 'Para adoção');
    expect(local()).toBeNull();

    await user.selectOptions(situacao(), 'Perdido');
    expect(local()).toHaveValue('');
  });

  it('mostra os erros por campo e foca o resumo, na ordem da tela', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.selectOptions(situacao(), 'Perdido');

    await user.click(submitButton());

    expect(screen.getByRole('group', { name: /Corrija os campos/ })).toHaveFocus();
    expect(summaryTargets()).toEqual(['#especie', '#descricao', '#local']);
    expect(especie()).toHaveAccessibleDescription(/Selecione a espécie do pet\./);
    expect(descricao()).toHaveAccessibleDescription(/Preencha a descrição do pet\./);
    expect(local()).toHaveAccessibleDescription(/Informe onde o pet foi visto/);
    for (const control of [especie(), descricao(), local()]) {
      expect(control).toHaveAttribute('aria-invalid', 'true');
    }
    expect(screen.queryByText(SENT_MESSAGE)).not.toBeInTheDocument();
  });

  it('exige a situação e não pede o local sem ela', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(submitButton());

    expect(summaryTargets()).toEqual(['#situacao', '#especie', '#descricao']);
    expect(situacao()).toHaveAccessibleDescription(/perdido ou para adoção/);
  });

  it('liga o erro do local no resumo quando "Perdido" é escolhido depois do envio', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(submitButton());

    await user.selectOptions(situacao(), 'Perdido');

    expect(summaryTargets()).toEqual(['#especie', '#descricao', '#local']);
    await user.click(screen.getByRole('link', { name: /Informe onde o pet foi visto/ }));
    expect(local()).toHaveFocus();

    // Escondido de novo, o campo não deixa erro para trás.
    await user.selectOptions(situacao(), 'Para adoção');
    expect(local()).toBeNull();
    expect(summaryTargets()).toEqual(['#especie', '#descricao']);
  });

  it('aceita pet para adoção sem local', async () => {
    const user = userEvent.setup();
    renderPage();
    await fillValidForm(user, 'Para adoção');

    await user.click(submitButton());

    expect(await screen.findByText(SENT_MESSAGE)).toBeVisible();
  });

  it('limita as fotos a 3 e rejeita tipo não aceito', async () => {
    const user = userEvent.setup();
    renderPage();
    await fillValidForm(user);
    const names = ['1.jpg', '2.jpg', '3.jpg', '4.jpg'];
    await user.upload(fotos(), names.map((name) => photo(name)));

    await user.click(submitButton());

    expect(fotos()).toHaveAccessibleDescription(/no máximo 3 fotos/);
    expect(summaryTargets()).toEqual(['#fotos']);

    for (const name of names) {
      await user.click(screen.getByRole('button', { name: `Remover ${name}` }));
    }
    // fireEvent ignora o atributo accept, como quem escolhe "todos os arquivos" no navegador.
    fireEvent.change(fotos(), { target: { files: [photo('laudo.pdf', 'application/pdf')] } });

    expect(fotos()).toHaveAccessibleDescription(/não é aceito/);
  });

  it('mostra a mensagem de exemplo no envio válido sem rede, armazenamento ou leitura das fotos', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const beaconSpy = vi.fn();
    vi.stubGlobal('navigator', Object.assign(Object.create(window.navigator), { sendBeacon: beaconSpy }));
    const spies = [
      fetchSpy,
      beaconSpy,
      vi.spyOn(XMLHttpRequest.prototype, 'send'),
      vi.spyOn(Storage.prototype, 'setItem'),
      vi.spyOn(Document.prototype, 'cookie', 'set'),
      vi.spyOn(FileReader.prototype, 'readAsDataURL'),
      vi.spyOn(FileReader.prototype, 'readAsArrayBuffer'),
    ];
    const user = userEvent.setup();
    renderPage();
    await fillValidForm(user);
    await user.upload(fotos(), photo());

    await user.click(submitButton());

    expect(await screen.findByText(SENT_MESSAGE)).toBeVisible();
    expect(screen.getByText(SENT_MESSAGE).closest('[role="status"]')).not.toBeNull();
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();
  });

  it('pode ser usado só pelo teclado', async () => {
    const user = userEvent.setup();
    renderPage();
    submitButton().focus();

    await user.keyboard('{Enter}');

    expect(screen.getByRole('group', { name: /Corrija os campos/ })).toHaveFocus();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(situacao()).toHaveFocus();
    for (const control of [especie, descricao, fotos]) {
      await user.tab();
      expect(control()).toHaveFocus();
    }
  });

  it('não tem violações de acessibilidade, inclusive com erros', async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    await expectNoA11yViolations(container);

    await user.selectOptions(situacao(), 'Perdido');
    await user.click(submitButton());

    await expectNoA11yViolations(container);
  });
});

describe('petSchema usado pela página', () => {
  const valid = { situacao: 'perdido', especie: 'gato', descricao: 'Pelo claro e coleira.', local: 'praça', fotos: [] };
  const fieldsWithError = (input) => petSchema.safeParse(input).error.issues.map((issue) => issue.path[0]);

  it('aponta o local vazio mesmo com outro campo de escolha inválido', () => {
    expect(fieldsWithError({ ...valid, especie: '', local: '   ' })).toEqual(['especie', 'local']);
  });

  it('limita o tamanho do local e da descrição', () => {
    expect(fieldsWithError({ ...valid, local: 'a'.repeat(201), descricao: 'a'.repeat(1001) })).toEqual([
      'descricao',
      'local',
    ]);
  });
});
