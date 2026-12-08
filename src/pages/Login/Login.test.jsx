import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PASSWORD_MAX } from '../../lib/validation/rules.js';
import { routes } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Login, { path } from './Login.page.jsx';

const route = routes.find((item) => item.path === path);
const SENT =
  'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado.';

const page = (
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path={path} element={<Login title={route.title} documentTitle={route.documentTitle} />} />
      <Route path="/cadastro" element={<h1>Página de cadastro</h1>} />
    </Routes>
  </MemoryRouter>
);

function renderPage() {
  return { user: userEvent.setup(), ...render(page) };
}

const emailInput = () => screen.getByLabelText(/^E-mail/);
const passwordInput = () => screen.getByLabelText(/^Senha/);
const submitButton = () => screen.getByRole('button', { name: 'Entrar' });

async function fillValid(user) {
  await user.type(emailInput(), 'morador@exemplo.com');
  await user.type(passwordInput(), 'senha-de-teste');
}

describe('Login (Tela 2)', () => {
  it('mostra o título, o aviso de exemplo e o alerta sobre a senha', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Área do morador' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
    const notice = screen.getByRole('note');
    expect(notice).toHaveTextContent(/ainda vai entrar em funcionamento/);
    expect(notice).toHaveTextContent('Não use uma senha real: esta tela ainda não funciona.');
    expect(screen.getByRole('form', { name: 'Entrar' })).toHaveAccessibleDescription(
      /não use uma senha real/i,
    );
  });

  it('tem o link de cadastro, que leva a /cadastro', async () => {
    const { user } = renderPage();
    const link = screen.getByRole('link', { name: 'É morador e ainda não faz parte? cadastre-se' });
    expect(link).toHaveAttribute('href', '/cadastro');
    await user.click(link);
    expect(screen.getByRole('heading', { name: 'Página de cadastro' })).toBeInTheDocument();
  });

  it('não pede ao navegador para salvar nem corrigir a senha', () => {
    renderPage();
    expect(passwordInput()).toHaveAttribute('type', 'password');
    expect(passwordInput()).toHaveAttribute('autocomplete', 'off');
    expect(passwordInput()).toHaveAttribute('spellcheck', 'false');
    expect(emailInput()).toHaveAttribute('autocomplete', 'email');
  });

  it('mostra e esconde a senha pelo ícone de olho, sem enviar o formulário', async () => {
    const { user } = renderPage();
    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(passwordInput()).toHaveAttribute('type', 'text');
    expect(passwordInput()).toHaveAttribute('autocomplete', 'off');
    expect(screen.queryByRole('group', { name: /Corrija/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Esconder senha' }));
    expect(passwordInput()).toHaveAttribute('type', 'password');
  });

  it('no envio vazio, mostra os erros por campo e foca o resumo', async () => {
    const { user, container } = renderPage();
    await user.click(submitButton());

    const summary = screen.getByRole('group', { name: 'Corrija os campos abaixo para continuar' });
    expect(summary).toHaveFocus();
    expect(emailInput()).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput()).toHaveAccessibleDescription(/Preencha o e-mail\./);
    expect(passwordInput()).toHaveAttribute('aria-invalid', 'true');
    expect(passwordInput()).toHaveAccessibleDescription(/Preencha a senha\./);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    await user.click(screen.getByRole('link', { name: 'Preencha a senha.' }));
    expect(passwordInput()).toHaveFocus();
    await expectNoA11yViolations(container);
  });

  it('valida o formato do e-mail e o tamanho da senha', async () => {
    const { user } = renderPage();
    await user.type(emailInput(), 'morador@');
    await user.click(passwordInput());
    await user.paste('a'.repeat(PASSWORD_MAX + 1));
    await user.click(submitButton());

    expect(emailInput()).toHaveAccessibleDescription(/Digite um e-mail válido/);
    expect(passwordInput()).toHaveAccessibleDescription(/no máximo 128 caracteres/);
  });

  it('no envio válido, anuncia que é um exemplo, e limpa a mensagem se o envio falhar', async () => {
    const { user, container } = renderPage();
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();

    await fillValid(user);
    await user.click(submitButton());
    expect(await screen.findByText(SENT)).toBeInTheDocument();
    expect(status).toHaveTextContent(SENT);
    await expectNoA11yViolations(container);

    await user.clear(emailInput());
    await user.click(submitButton());
    expect(status).toBeEmptyDOMElement();
  });

  it('funciona só com o teclado, na ordem dos campos', async () => {
    const { user } = renderPage();
    await user.tab();
    expect(emailInput()).toHaveFocus();
    await user.keyboard('morador@exemplo.com');
    await user.tab();
    expect(passwordInput()).toHaveFocus();
    await user.keyboard('senha-de-teste');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(passwordInput()).toHaveAttribute('type', 'text');
    await user.tab();
    expect(submitButton()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(await screen.findByText(SENT)).toBeInTheDocument();
    await user.tab();
    expect(screen.getByRole('link', { name: /cadastre-se/ })).toHaveFocus();
  });

  it('vem com o botão desativado no HTML pré-renderizado, sem envio nativo possível', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(page);
    expect(container.querySelector('button[type="submit"]')).toBeDisabled();

    renderPage();
    expect(submitButton()).toBeEnabled();
  });

  it('usa method="dialog", para o envio nativo não levar dados ao endereço', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(page);
    expect(container.querySelector('form')).toHaveAttribute('method', 'dialog');
    expect(container.querySelector('form')).not.toHaveAttribute('action');

    renderPage();
    expect(screen.getByRole('form', { name: 'Entrar' })).toHaveAttribute('method', 'dialog');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();
    await expectNoA11yViolations(container);
  });
});

describe('Login: nada sai do navegador nem é guardado', () => {
  const spies = {};

  beforeEach(() => {
    spies.fetch = vi.fn();
    vi.stubGlobal('fetch', spies.fetch);
    spies.xhr = vi.spyOn(XMLHttpRequest.prototype, 'send');
    spies.beacon = vi.fn();
    Object.defineProperty(navigator, 'sendBeacon', { configurable: true, value: spies.beacon });
    // localStorage e sessionStorage compartilham o protótipo Storage.
    spies.storage = vi.spyOn(Storage.prototype, 'setItem');
    spies.cookie = vi.spyOn(Document.prototype, 'cookie', 'set');
  });

  afterEach(() => {
    delete navigator.sendBeacon;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('o envio válido não faz requisição nem grava no navegador', async () => {
    const { user } = renderPage();
    await fillValid(user);
    await user.click(submitButton());
    await screen.findByText(SENT);

    for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
  });
});
