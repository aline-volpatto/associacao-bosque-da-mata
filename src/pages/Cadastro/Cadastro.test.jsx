import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MB } from '../../lib/validation/files.js';
import { maskCpf, syntheticCpf, withWrongCheckDigit } from '../../lib/validation/test-cpf.js';
import { routes } from '../../routes.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Cadastro, { path } from './Cadastro.page.jsx';

const route = routes.find((item) => item.path === path);
const SENT =
  'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado.';
// CPF sintético (dígitos verificadores calculados no teste) e demais dados fictícios.
const CPF = syntheticCpf('123456789');

const page = (
  <MemoryRouter initialEntries={[path]}>
    <Cadastro title={route.title} documentTitle={route.documentTitle} />
  </MemoryRouter>
);

function renderPage() {
  // applyAccept: false deixa escolher tipos fora do `accept`, para exercitar a validação.
  return { user: userEvent.setup({ applyAccept: false }), ...render(page) };
}

const field = {
  nome: () => screen.getByLabelText(/^Nome/),
  email: () => screen.getByLabelText(/^E-mail/),
  telefone: () => screen.getByLabelText(/^Telefone/),
  cpf: () => screen.getByLabelText(/^CPF/),
  senha: () => screen.getByLabelText(/^Senha/),
  comprovante: () => screen.getByLabelText(/^Comprovante de residência/),
  voluntario: () => screen.getByRole('checkbox', { name: 'Quero ser voluntário' }),
  aceitePolitica: () =>
    screen.getByRole('checkbox', { name: /^Li e aceito a política de privacidade/ }),
};
const submitButton = () => screen.getByRole('button', { name: 'Cadastrar' });

function makeFile(name = 'comprovante.pdf', type = 'application/pdf', size) {
  const file = new File(['conteudo-ficticio'], name, { type });
  if (size !== undefined) Object.defineProperty(file, 'size', { value: size });
  return file;
}

async function fillValid(user, comprovante = makeFile()) {
  await user.type(field.nome(), 'Pessoa de Teste');
  await user.type(field.email(), 'pessoa@exemplo.com');
  await user.type(field.telefone(), '(48) 99999-0000');
  await user.type(field.cpf(), maskCpf(CPF));
  await user.type(field.senha(), 'Senha-teste-1');
  await user.upload(field.comprovante(), comprovante);
  await user.click(field.aceitePolitica());
}

describe('Cadastro de moradores de exemplo', () => {
  it('mostra o título e o aviso de privacidade antes dos campos', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: 'Cadastro' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);

    const notice = screen.getByRole('note');
    expect(notice).toHaveTextContent(/exemplo e ainda vai entrar em funcionamento/);
    expect(notice).toHaveTextContent('Nada é lido, enviado ou guardado.');
    expect(notice.compareDocumentPosition(field.nome())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByRole('form', { name: 'Cadastro de morador' })).toHaveAccessibleDescription(
      /nada é lido, enviado ou guardado/i,
    );
  });

  it('tem somente os campos aprovados', () => {
    const { container } = renderPage();
    const names = Array.from(container.querySelectorAll('input, select, textarea'), (el) => el.name);
    expect(names).toEqual([
      'nome',
      'email',
      'telefone',
      'cpf',
      'senha',
      'comprovante',
      'voluntario',
      'aceitePolitica',
    ]);
  });

  it('não pede ao navegador para guardar CPF e senha e limita o seletor de arquivo', () => {
    renderPage();
    expect(field.cpf()).toHaveAttribute('autocomplete', 'off');
    expect(field.senha()).toHaveAttribute('autocomplete', 'off');
    expect(field.senha()).toHaveAttribute('type', 'password');
    expect(field.comprovante()).toHaveAttribute(
      'accept',
      'image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf',
    );
    expect(field.comprovante()).not.toHaveAttribute('multiple');
  });

  it('mostra e esconde a senha pelo ícone de olho, sem enviar o formulário', async () => {
    const { user } = renderPage();
    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(field.senha()).toHaveAttribute('type', 'text');
    expect(field.senha()).toHaveAttribute('autocomplete', 'off');
    expect(screen.queryByRole('group', { name: /Corrija/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Esconder senha' }));
    expect(field.senha()).toHaveAttribute('type', 'password');
  });

  it('no envio vazio, mostra os erros por campo e foca o resumo', async () => {
    const { user, container } = renderPage();
    await user.click(submitButton());

    const summary = screen.getByRole('group', { name: 'Corrija os campos abaixo para continuar' });
    expect(summary).toHaveFocus();
    const messages = {
      nome: /Preencha o nome\./,
      email: /Preencha o e-mail\./,
      telefone: /Preencha o telefone\./,
      cpf: /Preencha o CPF\./,
      senha: /Crie uma senha\./,
      comprovante: /Anexe o comprovante/,
      aceitePolitica: /Marque a caixa para aceitar a política de privacidade/,
    };
    for (const [name, message] of Object.entries(messages)) {
      expect(field[name]()).toHaveAttribute('aria-invalid', 'true');
      expect(field[name]()).toHaveAccessibleDescription(message);
    }
    expect(field.voluntario()).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByText(SENT)).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Anexe o comprovante/ }));
    expect(field.comprovante()).toHaveFocus();
    await expectNoA11yViolations(container);
  });

  it.each([
    ['nome', 'Pessoa 123', /apenas letras/],
    ['email', 'pessoa@', /e-mail válido/],
    ['telefone', '99999-0000', /com DDD e sem o \+55: 10 dígitos/],
    ['cpf', '123', /precisa ter 11 dígitos/],
    ['cpf', maskCpf(withWrongCheckDigit(CPF)), /CPF inválido/],
    ['cpf', '111.111.111-11', /CPF inválido/],
    ['senha', 'somenteletras', /Erro: Faltou na senha: uma letra maiúscula e um caractere especial/],
    ['senha', 'Aa!xxxxxxxxxxxxxx', /Erro: A senha pode ter no máximo 16 caracteres; você digitou 17/],
  ])('rejeita %s inválido: %s', async (name, value, message) => {
    const { user } = renderPage();
    await fillValid(user);
    await user.clear(field[name]());
    await user.type(field[name](), value);
    await user.click(submitButton());

    expect(field[name]()).toHaveAttribute('aria-invalid', 'true');
    expect(field[name]()).toHaveAccessibleDescription(message);
    expect(screen.queryByText(SENT)).not.toBeInTheDocument();
  });

  it.each([
    ['tipo errado', makeFile('planilha.csv', 'text/csv'), /não é aceito/],
    ['extensão que não combina', makeFile('foto.exe', 'image/png'), /não é aceito/],
    ['mais de 5 MB', makeFile('grande.pdf', 'application/pdf', 5 * MB + 1), /passa de 5 MB/],
    ['arquivo vazio', makeFile('vazio.pdf', 'application/pdf', 0), /está vazio/],
  ])('rejeita comprovante: %s', async (_case, file, message) => {
    const { user } = renderPage();
    await fillValid(user, file);
    await user.click(submitButton());

    expect(field.comprovante()).toHaveAttribute('aria-invalid', 'true');
    expect(field.comprovante()).toHaveAccessibleDescription(message);
    expect(screen.queryByText(SENT)).not.toBeInTheDocument();
  });

  it('no envio válido, anuncia que é um exemplo, e limpa a mensagem se o envio falhar', async () => {
    const { user, container } = renderPage();
    await fillValid(user);
    await user.click(submitButton());

    const message = await screen.findByText(SENT);
    const status = message.closest('[role="status"]');
    expect(status).not.toBeNull();
    expect(screen.queryByRole('group', { name: /Corrija/ })).not.toBeInTheDocument();
    await expectNoA11yViolations(container);

    await user.clear(field.nome());
    await user.click(submitButton());
    expect(status).toBeEmptyDOMElement();
  });

  it('funciona só com o teclado, na ordem dos campos', async () => {
    const { user } = renderPage();
    const typed = [
      ['nome', 'Pessoa de Teste'],
      ['email', 'pessoa@exemplo.com'],
      ['telefone', '48999990000'],
      ['cpf', CPF],
      ['senha', 'Senha-teste-1'],
    ];
    for (const [name, value] of typed) {
      await user.tab();
      expect(field[name]()).toHaveFocus();
      await user.keyboard(value);
    }
    await user.tab();
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toHaveFocus();
    await user.tab();
    expect(field.comprovante()).toHaveFocus();
    // O seletor de arquivos é do sistema: o teste só simula a escolha.
    await user.upload(field.comprovante(), makeFile('foto.jpg', 'image/jpeg'));
    field.comprovante().focus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Remover foto.jpg' })).toHaveFocus();
    await user.tab();
    expect(field.voluntario()).toHaveFocus();
    await user.keyboard(' ');
    expect(field.voluntario()).toBeChecked();
    await user.tab();
    expect(field.aceitePolitica()).toHaveFocus();
    await user.keyboard(' ');
    expect(field.aceitePolitica()).toBeChecked();
    await user.tab();
    expect(screen.getByRole('link', { name: 'política de privacidade' })).toHaveFocus();
    await user.tab();
    expect(submitButton()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(await screen.findByText(SENT)).toBeInTheDocument();
  });

  it('vem com o botão desativado no HTML pré-renderizado, sem envio nativo possível', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(page);
    expect(container.querySelector('button[type="submit"]')).toBeDisabled();
    expect(container.querySelector('form')).not.toHaveAttribute('action');

    renderPage();
    expect(submitButton()).toBeEnabled();
  });

  it('usa method="dialog", para o envio nativo não levar dados ao endereço', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(page);
    expect(container.querySelector('form')).toHaveAttribute('method', 'dialog');

    renderPage();
    expect(screen.getByRole('form', { name: 'Cadastro de morador' })).toHaveAttribute(
      'method',
      'dialog',
    );
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPage();
    await expectNoA11yViolations(container);
  });
});

describe('Cadastro: nada é lido, enviado nem guardado', () => {
  const spies = {};
  let originalCreateObjectURL;

  beforeEach(() => {
    spies.fetch = vi.fn();
    vi.stubGlobal('fetch', spies.fetch);
    spies.xhr = vi.spyOn(XMLHttpRequest.prototype, 'send');
    spies.beacon = vi.fn();
    Object.defineProperty(navigator, 'sendBeacon', { configurable: true, value: spies.beacon });
    // localStorage e sessionStorage compartilham o protótipo Storage.
    spies.storage = vi.spyOn(Storage.prototype, 'setItem');
    spies.cookie = vi.spyOn(Document.prototype, 'cookie', 'set');
    // Leitura do conteúdo do comprovante.
    for (const method of ['readAsArrayBuffer', 'readAsBinaryString', 'readAsDataURL', 'readAsText']) {
      spies[method] = vi.spyOn(FileReader.prototype, method);
    }
    spies.slice = vi.spyOn(Blob.prototype, 'slice');
    originalCreateObjectURL = URL.createObjectURL; // o jsdom não implementa
    spies.objectUrl = vi.fn();
    URL.createObjectURL = spies.objectUrl;
  });

  afterEach(() => {
    delete navigator.sendBeacon;
    if (originalCreateObjectURL === undefined) delete URL.createObjectURL;
    else URL.createObjectURL = originalCreateObjectURL;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('o envio válido não lê o arquivo, não faz requisição nem grava no navegador', async () => {
    const { user } = renderPage();
    const address = window.location.href;
    const file = makeFile();
    // Métodos de leitura que o jsdom pode não ter no protótipo: espiados no próprio arquivo.
    for (const method of ['text', 'arrayBuffer', 'stream', 'bytes']) {
      spies[method] = vi.fn();
      Object.defineProperty(file, method, { configurable: true, value: spies[method] });
    }
    await fillValid(user, file);
    await user.click(field.voluntario());
    await user.click(submitButton());
    await screen.findByText(SENT);

    for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
    expect(window.location.href).toBe(address);
  });

  describe('máscara do telefone', () => {
    it('usa teclado numérico e mascara conforme a pessoa digita', async () => {
      const { user } = renderPage();
      expect(field.telefone()).toHaveAttribute('inputmode', 'numeric');
      await user.type(field.telefone(), '48999990000');
      expect(field.telefone()).toHaveValue('(48) 99999-0000');
      await user.clear(field.telefone());
      await user.type(field.telefone(), '4832650123');
      expect(field.telefone()).toHaveValue('(48) 3265-0123');
    });

    it('aceita colar com e sem pontuação', async () => {
      const { user } = renderPage();
      await user.click(field.telefone());
      await user.paste('+55 (48) 99999-0000');
      expect(field.telefone()).toHaveValue('(48) 99999-0000');
      await user.clear(field.telefone());
      await user.paste('48999990000');
      expect(field.telefone()).toHaveValue('(48) 99999-0000');
    });

    it('mantém o cursor ao apagar no meio do número', async () => {
      const { user } = renderPage();
      await user.type(field.telefone(), '48999990000');
      field.telefone().setSelectionRange(6, 6);
      await user.keyboard('{Backspace}');
      expect(field.telefone()).toHaveValue('(48) 9999-0000');
      expect(field.telefone().selectionStart).toBe(5);
    });

    it('apaga o dígito ao dar Backspace sobre um símbolo', async () => {
      const { user } = renderPage();
      await user.type(field.telefone(), '489');
      await user.keyboard('{Backspace}{Backspace}');
      expect(field.telefone()).toHaveValue('(4');
    });
  });
});
