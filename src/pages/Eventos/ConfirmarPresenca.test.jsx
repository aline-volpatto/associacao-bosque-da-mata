import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { setClock } from '../../lib/date.js';
import { routes } from '../../routes.js';
import * as services from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Eventos, { path } from './Eventos.page.jsx';

vi.mock('../../services/index.js', { spy: true });

const route = routes.find((item) => item.path === path);

// Nos meses de Date, 11 é dezembro.
const ANTES = new Date(2026, 11, 8, 12);

async function renderPage(hoje = ANTES) {
  setClock(() => hoje);
  const user = userEvent.setup();
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <Eventos title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
  await screen.findByRole('article', { name: 'Natal do Bosque' });
  return { user, ...view };
}

const toggle = () => screen.getByRole('button', { name: 'Confirmar presença' });
const form = () => screen.getByRole('form', { name: 'Confirmar presença: Natal do Bosque' });
const queryForm = () => screen.queryByRole('form');
const pessoas = () => screen.getByRole('textbox', { name: /^Número de pessoas/ });
const nomes = () => screen.getByRole('textbox', { name: /^Nome de todas as pessoas que irão \(inclusive você\)/ });
const observacao = () => screen.getByRole('textbox', { name: /^Observação/ });
const enviar = () => screen.getByRole('button', { name: 'Enviar' });
const status = () => screen.getByRole('status');

async function open() {
  const view = await renderPage();
  await view.user.click(toggle());
  return view;
}

afterEach(() => {
  setClock();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Confirmar presença: quando o botão aparece', () => {
  it.each([
    ['antes do evento', ANTES],
    ['no fim do dia do evento', new Date(2026, 11, 13, 23, 59)],
  ])('aparece %s', async (_quando, hoje) => {
    await renderPage(hoje);

    expect(toggle()).toHaveAccessibleDescription('Natal do Bosque');
    expect(queryForm()).not.toBeInTheDocument();
  });

  it('some depois da data do evento, que continua na página', async () => {
    await renderPage(new Date(2026, 11, 14, 0, 0));

    expect(screen.queryByRole('button', { name: 'Confirmar presença' })).not.toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Natal do Bosque' })).toBeInTheDocument();
  });
});

describe('Confirmar presença: formulário', () => {
  it('abre e fecha só pelo teclado, devolvendo o foco ao botão', async () => {
    const { user } = await renderPage();
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');

    await user.tab();
    expect(toggle()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(toggle().getAttribute('aria-controls'))).toContainElement(form());

    // Os campos desabilitados ficam fora da ordem de tabulação.
    await user.tab();
    expect(pessoas()).toHaveFocus();

    const fechar = screen.getByRole('button', { name: 'Fechar' });
    for (let step = 0; step < 10 && document.activeElement !== fechar; step += 1) await user.tab();
    await user.keyboard('{Enter}');
    expect(queryForm()).not.toBeInTheDocument();
    expect(toggle()).toHaveFocus();
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard(' ');
    expect(form()).toBeInTheDocument();
    await user.keyboard(' ');
    expect(queryForm()).not.toBeInTheDocument();
  });

  it('descarta o que foi digitado ao fechar', async () => {
    const { user } = await open();

    await user.type(pessoas(), '3');
    await user.type(nomes(), 'Pessoa Um');
    await user.click(toggle());
    await user.click(toggle());

    expect(pessoas()).toHaveValue('');
    expect(nomes()).toHaveValue('');
  });

  it('mostra o aviso de exemplo ligado ao formulário, sem envio nativo', async () => {
    await open();

    const notice = screen.getByRole('note');
    expect(notice).toBeVisible();
    expect(form()).toHaveAttribute('aria-describedby', notice.id);
    expect(form()).toHaveAttribute('method', 'dialog');
    expect(form()).not.toHaveAttribute('action');
  });

  it('pede, no aviso, para não escrever dados pessoais na observação', async () => {
    await open();

    const pedido = 'Na observação, não escreva nomes, telefones, endereços ou outros dados pessoais.';
    expect(screen.getByRole('note')).toHaveTextContent(pedido);
    expect(form()).toHaveAccessibleDescription(expect.stringContaining(pedido));
  });

  it('pede o nome de todas as pessoas, um por linha, com ajuda explícita', async () => {
    await open();

    expect(nomes().tagName).toBe('TEXTAREA');
    expect(nomes()).toHaveAttribute('aria-required', 'true');
    expect(nomes()).toHaveAttribute('autocomplete', 'off');
    expect(nomes()).toHaveAttribute('spellcheck', 'false');
    expect(nomes()).toHaveAccessibleDescription(
      'Escreva um nome por linha, incluindo o seu. A quantidade de nomes deve ser igual ao número de pessoas.',
    );
    expect(pessoas()).toHaveAccessibleDescription('De 1 a 20, contando com você.');
  });

  it('recusa quantidade de nomes diferente do número de pessoas e aceita a correta', async () => {
    const { user } = await open();
    const mensagem =
      'Você informou 2 pessoas e escreveu 1 nome. Escreva um nome por linha, um para cada pessoa.';

    await user.type(pessoas(), '2');
    await user.type(nomes(), 'Pessoa Um');
    await user.click(enviar());

    expect(screen.getByRole('group', { name: 'Corrija os campos abaixo para continuar' })).toHaveFocus();
    expect(nomes()).toHaveAttribute('aria-invalid', 'true');
    expect(nomes()).toHaveAccessibleDescription(expect.stringContaining(`Erro: ${mensagem}`));
    expect(status()).toBeEmptyDOMElement();
    await user.click(screen.getByRole('link', { name: mensagem }));
    expect(nomes()).toHaveFocus();

    await user.type(nomes(), '{Enter}Pessoa Dois');
    await user.click(enviar());
    expect(nomes()).not.toHaveAttribute('aria-invalid');
    expect(status()).not.toBeEmptyDOMElement();
  });

  it('lista os erros na ordem da tela', async () => {
    const { user } = await open();

    await user.type(pessoas(), '2');
    await user.type(nomes(), 'Pessoa Um');
    await user.click(observacao());
    await user.paste('a'.repeat(501));
    await user.click(enviar());

    const resumo = screen.getByRole('group', { name: 'Corrija os campos abaixo para continuar' });
    expect(within(resumo).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '#natal-do-bosque-2026-nomes',
      '#natal-do-bosque-2026-observacao',
    ]);
  });

  it('deixa os dados do morador vazios, desabilitados e explicados', async () => {
    await open();

    const grupo = screen.getByRole('group', { name: 'Seus dados' });
    expect(grupo).toHaveAccessibleDescription(
      'Nome, e-mail e telefone serão preenchidos quando a pessoa estiver logada.',
    );
    for (const name of ['Nome', 'E-mail', 'Telefone']) {
      const campo = within(grupo).getByRole('textbox', { name });
      expect(campo).toBeDisabled();
      expect(campo).toHaveValue('');
      expect(campo).not.toHaveAttribute('placeholder');
    }
  });

  it('exige o número de pessoas e leva o foco ao resumo e ao campo', async () => {
    const { user } = await open();

    await user.click(enviar());

    const resumo = screen.getByRole('group', { name: 'Corrija os campos abaixo para continuar' });
    expect(resumo).toHaveFocus();
    expect(pessoas()).toHaveAttribute('aria-invalid', 'true');
    expect(observacao()).not.toHaveAttribute('aria-invalid');
    expect(status()).toBeEmptyDOMElement();
    expect(services.submitExemplo).not.toHaveBeenCalled();

    await user.click(within(resumo).getByRole('link', { name: 'Preencha o número de pessoas.' }));
    expect(pessoas()).toHaveFocus();
  });

  it('aceita sem observação e um envio inválido depois limpa o aviso', async () => {
    vi.mocked(services.submitExemplo).mockClear();
    const { user } = await open();

    await user.type(pessoas(), '1');
    await user.type(nomes(), 'Pessoa Um');
    await user.click(enviar());
    expect(status()).not.toBeEmptyDOMElement();
    // Nada do que foi digitado é passado ao serviço.
    expect(services.submitExemplo).toHaveBeenCalledWith();

    await user.clear(pessoas());
    await user.type(pessoas(), '2,5');
    await user.click(enviar());
    expect(status()).toBeEmptyDOMElement();
    expect(pessoas()).toHaveAccessibleDescription(/Digite um número inteiro de pessoas, de 1 a 20\./);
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
    const { user } = await open();

    await user.click(enviar());
    await user.type(pessoas(), '2');
    await user.type(nomes(), 'Pessoa Um{Enter}Pessoa Dois');
    await user.type(observacao(), 'Chegaremos um pouco depois.');
    await user.click(enviar());

    expect(status()).not.toBeEmptyDOMElement();
    for (const spy of [fetchSpy, beaconSpy, xhrSpy, storageSpy, cookieSpy]) {
      expect(spy).not.toHaveBeenCalled();
    }
    delete window.navigator.sendBeacon;
  });

  it('não tem violações de acessibilidade fechado, aberto e com erros', async () => {
    const { container, user } = await renderPage();

    await expectNoA11yViolations(container);
    await user.click(toggle());
    await expectNoA11yViolations(container);
    await user.click(enviar());
    await expectNoA11yViolations(container);
  });
});
