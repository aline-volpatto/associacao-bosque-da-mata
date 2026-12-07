import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AREAS_INTERESSE,
  DIAS_DISPONIVEIS,
  TURNOS_DISPONIVEIS,
} from '../../lib/validation/schemas.js';
import { routes } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import FacaParte, { path } from './FacaParte.page.jsx';
import { facaParteTexto } from './texto.js';

const route = routes.find((item) => item.path === path);

const SUMMARY_TITLE = 'Corrija os campos abaixo para continuar';

const GROUPS = [
  { id: 'areas', name: 'Áreas de interesse', options: AREAS_INTERESSE, error: 'Marque pelo menos uma área de interesse.' },
  { id: 'dias', name: 'Dias disponíveis', options: DIAS_DISPONIVEIS, error: 'Marque pelo menos um dia disponível.' },
  { id: 'turnos', name: 'Turnos disponíveis', options: TURNOS_DISPONIVEIS, error: 'Marque pelo menos um turno disponível.' },
];

const page = (
  <MemoryRouter initialEntries={[path]}>
    <FacaParte title={route.title} documentTitle={route.documentTitle} />
  </MemoryRouter>
);

function renderPage() {
  return { user: userEvent.setup(), ...render(page) };
}

const group = (name) => screen.getByRole('group', { name: new RegExp(`^${name}`) });
const submitButton = () => screen.getByRole('button', { name: 'Enviar' });
const status = () => screen.getByRole('status');
const summaryMessages = () =>
  within(screen.getByRole('group', { name: SUMMARY_TITLE }))
    .getAllByRole('link')
    .map((link) => link.textContent);

async function mark(user, ...names) {
  for (const name of names) await user.click(screen.getByRole('checkbox', { name }));
}

const fillValid = (user) => mark(user, 'Eventos do bairro', 'Fins de semana', 'Manhã');

async function tabTo(user, element) {
  for (let step = 0; step < 30 && document.activeElement !== element; step += 1) await user.tab();
  expect(element).toHaveFocus();
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Página Faça parte', () => {
  it('mostra o título da rota como h1, o texto e define o título do documento', () => {
    renderPage();

    expect(path).toBe('/faca-parte');
    expect(screen.getByRole('heading', { level: 1, name: 'Faça parte' })).toBeInTheDocument();
    for (const paragraph of facaParteTexto.paragraphs) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }
    expect(document.title).toBe(route.documentTitle);
  });

  it('não inventa fatos: o texto não traz números, e-mails nem links', () => {
    expect(facaParteTexto.paragraphs.join(' ')).not.toMatch(/\d|@|https?:\/\//);
  });

  it('avisa de forma visível que o formulário é um exemplo e liga o aviso ao formulário', () => {
    renderPage();

    const notice = screen.getByRole('note');
    expect(notice).toBeVisible();
    expect(notice).toHaveTextContent('ainda vai entrar em funcionamento');
    expect(screen.getByRole('form', { name: 'Quero ser voluntário' })).toHaveAttribute('aria-describedby', notice.id);
  });

  it('oferece somente as opções aceitas pelo esquema, sem campos de identificação', () => {
    renderPage();

    expect(screen.getAllByRole('checkbox')).toHaveLength(GROUPS.flatMap((item) => item.options).length);
    for (const { name, options } of GROUPS) {
      for (const { label } of options) {
        expect(within(group(name)).getByRole('checkbox', { name: label })).not.toBeChecked();
      }
    }
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('no envio vazio mostra os erros por grupo e leva o foco ao resumo', async () => {
    const { user } = renderPage();

    await user.click(submitButton());

    expect(screen.getByRole('group', { name: SUMMARY_TITLE })).toHaveFocus();
    expect(summaryMessages()).toEqual(GROUPS.map((item) => item.error));
    for (const { name, error } of GROUPS) {
      expect(group(name)).toHaveAttribute('aria-invalid', 'true');
      expect(group(name)).toHaveAccessibleDescription(`Erro: ${error}`);
    }
    expect(status()).toBeEmptyDOMElement();

    await user.click(screen.getByRole('link', { name: GROUPS[1].error }));
    expect(screen.getByRole('checkbox', { name: 'Dias úteis' })).toHaveFocus();
  });

  it.each([
    ['areas', ['Dias úteis', 'Noite']],
    ['dias', ['Animais', 'Tarde']],
    ['turnos', ['Comunicação', 'Dias úteis']],
  ])('exige o grupo %s mesmo com os outros preenchidos', async (missing, marked) => {
    const { user } = renderPage();

    await mark(user, ...marked);
    await user.click(submitButton());

    expect(summaryMessages()).toEqual([GROUPS.find((item) => item.id === missing).error]);
    expect(status()).toBeEmptyDOMElement();
  });

  it('no envio válido anuncia que é um exemplo e que nada foi enviado', async () => {
    const { user } = renderPage();

    await fillValid(user);
    await user.click(submitButton());

    expect(status()).toHaveTextContent(
      'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado.',
    );
    expect(screen.queryByText(SUMMARY_TITLE)).not.toBeInTheDocument();
  });

  it('limpa a mensagem de exemplo quando um novo envio é inválido', async () => {
    const { user } = renderPage();

    await fillValid(user);
    await user.click(submitButton());
    await mark(user, 'Manhã');
    await user.click(submitButton());

    expect(status()).toBeEmptyDOMElement();
  });

  it('pode ser preenchido e enviado só pelo teclado', async () => {
    const { user } = renderPage();

    for (const name of ['Eventos do bairro', 'Dias úteis', 'Manhã']) {
      await tabTo(user, screen.getByRole('checkbox', { name }));
      await user.keyboard(' ');
    }
    await tabTo(user, submitButton());
    await user.keyboard('{Enter}');

    expect(status()).toHaveTextContent(facaParteTexto.envioExemplo);
  });

  it('não faz requisição nem grava no navegador', async () => {
    const fetchSpy = vi.fn();
    const beaconSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    // O jsdom não tem sendBeacon; o espião é criado para o teste e removido depois.
    Object.defineProperty(window.navigator, 'sendBeacon', { value: beaconSpy, configurable: true });
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'open');
    // Cobre localStorage e sessionStorage.
    const storageSpy = vi.spyOn(Storage.prototype, 'setItem');
    const cookieSpy = vi.spyOn(document, 'cookie', 'set');
    const { user } = renderPage();

    await user.click(submitButton());
    await fillValid(user);
    await user.click(submitButton());

    expect(status()).toHaveTextContent(facaParteTexto.envioExemplo);
    for (const spy of [fetchSpy, beaconSpy, xhrSpy, storageSpy, cookieSpy]) {
      expect(spy).not.toHaveBeenCalled();
    }
    delete window.navigator.sendBeacon;
  });

  it('no HTML pré-renderizado o envio fica desativado e só é liberado após a hidratação', async () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(page);
    document.body.append(container);

    const form = container.querySelector('form');
    const button = container.querySelector('button[type="submit"]');
    expect(button).toBeDisabled();
    expect(form).toHaveAttribute('method', 'dialog');
    expect(form).not.toHaveAttribute('action');

    const onRecoverableError = vi.fn();
    let root;
    await act(async () => {
      root = hydrateRoot(container, page, { onRecoverableError });
    });

    expect(button).toBeEnabled();
    expect(onRecoverableError).not.toHaveBeenCalled();
    act(() => root.unmount());
    container.remove();
  });

  it('não tem violações de acessibilidade, antes e depois dos erros', async () => {
    const { container, user } = renderPage();

    await expectNoA11yViolations(container);
    await user.click(submitButton());
    await expectNoA11yViolations(container);
  });
});
