import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../../routes.js';
import { getTelefones } from '../../services/index.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import Ocorrencias, { path } from './Ocorrencias.page.jsx';

const route = routes.find((item) => item.path === path);

const SENT_MESSAGE =
  'Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado.';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Ocorrencias title={route.title} documentTitle={route.documentTitle} />
    </MemoryRouter>,
  );
}

const FIELDS = {
  relato: { role: 'textbox', label: /^Relato/ },
  assunto: { role: 'combobox', label: /^Assunto/ },
  prioridade: { role: 'combobox', label: /^Prioridade/ },
  endereco: { role: 'textbox', label: /^Endereço da ocorrência/ },
  referencia: { role: 'textbox', label: /^Referência/ },
};
const field = ({ role, label }) => screen.getByRole(role, { name: label });

const submitButton = () => screen.getByRole('button', { name: 'ENVIAR' });
// Há duas regiões "status" na tela: a contagem de fotos e o resultado do envio (a última).
const submitStatus = () => screen.getAllByRole('status').at(-1);
const photosInput = () => screen.getByLabelText(/^Anexar fotos/);

// O conteúdo é irrelevante (nunca é lido): o tamanho é só declarado.
function makePhoto(name, { type = 'image/jpeg', size = 1024 } = {}) {
  const file = new File(['x'], name, { type, lastModified: 1 });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

async function fillValidForm(user) {
  await user.type(field(FIELDS.relato), 'Buraco grande no meio da rua.');
  await user.selectOptions(field(FIELDS.assunto), 'Infraestrutura e vias');
  await user.selectOptions(field(FIELDS.prioridade), 'Alta');
  await user.type(field(FIELDS.endereco), 'Rua de exemplo, 100');
}

describe('Página Ocorrências', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('mostra o título da rota como h1 e define o título do documento', () => {
    renderPage();

    expect(path).toBe('/ocorrencias');
    expect(screen.getByRole('heading', { level: 1, name: 'Ocorrências' })).toBeInTheDocument();
    expect(document.title).toBe(route.documentTitle);
  });

  it('mostra o aviso de emergência antes do formulário, com link para Telefones úteis', () => {
    const { container } = renderPage();
    const notice = screen.getByText('Em emergência, ligue 190 (Polícia), 192 (SAMU) ou 193 (Bombeiros).');

    expect(notice).toBeVisible();
    expect(screen.getByRole('link', { name: 'Ver telefones úteis' })).toHaveAttribute('href', '/telefones-uteis');
    expect(notice.compareDocumentPosition(container.querySelector('form'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('usa no aviso números de emergência que constam nos telefones úteis', async () => {
    const emergency = (await getTelefones()).filter((item) => item.categoria === 'emergência');

    expect(emergency.map((item) => item.numero)).toEqual(expect.arrayContaining(['190', '192', '193']));
  });

  it('avisa que o formulário é um exemplo e liga o aviso ao formulário', () => {
    const { container } = renderPage();

    expect(screen.getByText(/Nenhum dado é enviado nem guardado/)).toBeVisible();
    expect(container.querySelector('form')).toHaveAccessibleDescription(/é um exemplo/);
  });

  it('avisa junto ao botão que a ocorrência não será enviada', () => {
    renderPage();
    const text = 'Exemplo: esta ocorrência não será enviada a ninguém.';
    const note = screen.getByText(text);

    expect(note).toBeVisible();
    expect(note.nextElementSibling).toBe(submitButton());
    expect(submitButton()).toHaveAccessibleDescription(text);
  });

  it('dá nome ao formulário', () => {
    renderPage();

    expect(screen.getByRole('form', { name: 'Registrar ocorrência' })).toBeInTheDocument();
  });

  it('tem os campos do desenho e as opções de assunto e prioridade', () => {
    renderPage();
    const options = (name) => within(field(name)).getAllByRole('option').map((option) => option.textContent);

    expect(options(FIELDS.assunto)).toEqual([
      'Selecione uma opção',
      'Infraestrutura e vias',
      'Segurança e vigilância',
      'Limpeza e meio ambiente',
      'Animais e convivência',
      'Outro',
    ]);
    expect(options(FIELDS.prioridade)).toEqual(['Selecione uma opção', 'Baixa', 'Média', 'Alta', 'Urgente']);
    expect(field(FIELDS.relato)).toHaveAttribute('placeholder', 'Digite aqui o relato da sua ocorrência...');
    expect(field(FIELDS.referencia)).toHaveAttribute('placeholder', 'perto do...');
    expect(field(FIELDS.referencia)).not.toHaveAttribute('aria-required');
  });

  it('não permite envio nativo e desliga o preenchimento automático', () => {
    const { container } = renderPage();
    const form = container.querySelector('form');

    expect(form).toHaveAttribute('method', 'dialog');
    expect(form).not.toHaveAttribute('action');
    expect(form).toHaveAttribute('autocomplete', 'off');
  });

  it('mostra os erros por campo e foca o resumo, na ordem da tela', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(submitButton());

    const summary = screen.getByRole('group', { name: 'Corrija os campos abaixo para continuar' });
    expect(summary).toHaveFocus();
    expect(within(summary).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '#relato',
      '#assunto',
      '#prioridade',
      '#endereco',
    ]);
    for (const name of [FIELDS.relato, FIELDS.assunto, FIELDS.prioridade, FIELDS.endereco]) {
      expect(field(name)).toHaveAttribute('aria-invalid', 'true');
    }
    expect(field(FIELDS.relato)).toHaveAccessibleDescription(/Preencha o relato\./);
    expect(field(FIELDS.assunto)).toHaveAccessibleDescription(/Selecione o assunto da ocorrência\./);
    expect(field(FIELDS.prioridade)).toHaveAccessibleDescription(/Selecione a prioridade/);
    expect(field(FIELDS.endereco)).toHaveAccessibleDescription(/Preencha o endereço da ocorrência\./);
    expect(field(FIELDS.referencia)).not.toHaveAttribute('aria-invalid');
    expect(submitStatus()).toBeEmptyDOMElement();
  });

  it('valida o tamanho da referência', async () => {
    const user = userEvent.setup();
    renderPage();
    await fillValidForm(user);
    await user.click(field(FIELDS.referencia));
    await user.paste('a'.repeat(201));

    await user.click(submitButton());

    expect(field(FIELDS.referencia)).toHaveAccessibleDescription(/pode ter no máximo 200 caracteres/);
    expect(submitStatus()).toBeEmptyDOMElement();
  });

  it('no envio válido mostra a mensagem de exemplo e a limpa num envio inválido', async () => {
    const user = userEvent.setup();
    renderPage();
    await fillValidForm(user);

    await user.click(submitButton());

    expect(await screen.findByText(SENT_MESSAGE)).toBeVisible();
    expect(submitStatus()).toHaveTextContent(SENT_MESSAGE);
    expect(screen.queryByRole('group', { name: /Corrija os campos/ })).not.toBeInTheDocument();

    await user.clear(field(FIELDS.endereco));
    await user.click(submitButton());

    expect(submitStatus()).toBeEmptyDOMElement();
  });

  it('não faz requisições nem grava nada no navegador', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const beaconSpy = vi.fn();
    vi.stubGlobal('navigator', Object.assign(Object.create(window.navigator), { sendBeacon: beaconSpy }));
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'send');
    const storageSpy = vi.spyOn(Storage.prototype, 'setItem');
    const cookieSpy = vi.spyOn(Document.prototype, 'cookie', 'set');
    const user = userEvent.setup();
    renderPage();
    await fillValidForm(user);

    await user.click(submitButton());
    await screen.findByText(SENT_MESSAGE);

    for (const spy of [fetchSpy, beaconSpy, xhrSpy, storageSpy, cookieSpy]) {
      expect(spy).not.toHaveBeenCalled();
    }
  });

  it('pode ser preenchido e enviado só pelo teclado', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.tab();
    expect(screen.getByRole('link', { name: 'Ver telefones úteis' })).toHaveFocus();
    for (const name of Object.values(FIELDS)) {
      await user.tab();
      expect(field(name)).toHaveFocus();
    }
    await user.tab();
    expect(photosInput()).toHaveFocus();
    await user.tab();
    expect(submitButton()).toHaveFocus();

    await user.keyboard('{Enter}');

    expect(screen.getByRole('group', { name: /Corrija os campos/ })).toHaveFocus();
  });

  it('não tem violações de acessibilidade, inclusive com erros', async () => {
    const user = userEvent.setup();
    const { container } = renderPage();
    await expectNoA11yViolations(container);

    await user.click(submitButton());

    await expectNoA11yViolations(container);
  });

  describe('Anexar fotos', () => {
    const MAX_SIZE = 5 * 1024 * 1024;
    // applyAccept: false simula quem ignora o filtro do seletor de arquivos.
    const setup = () => userEvent.setup({ applyAccept: false });

    it('é opcional, aceita só imagens e tem o botão "Escolher fotos"', () => {
      renderPage();
      const input = photosInput();

      expect(input).toHaveAccessibleName('Anexar fotos (opcional)');
      expect(input).toHaveAccessibleDescription(/Até 3 fotos JPEG, PNG ou WebP, de até 5 MB cada\./);
      expect(input).toHaveAttribute('accept', 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp');
      expect(input).toHaveAttribute('multiple');
      expect(input).not.toHaveAttribute('aria-required');
      expect(screen.getByText('Escolher fotos')).toBeVisible();
    });

    it('aceita 3 fotos, nos três formatos e no limite de tamanho', async () => {
      const user = setup();
      renderPage();
      await fillValidForm(user);
      await user.upload(photosInput(), [
        makePhoto('rua.jpg', { size: MAX_SIZE }),
        makePhoto('poste.png', { type: 'image/png' }),
        makePhoto('muro.webp', { type: 'image/webp' }),
      ]);

      await user.click(submitButton());

      expect(await screen.findByText(SENT_MESSAGE)).toBeVisible();
      expect(photosInput()).not.toHaveAttribute('aria-invalid');
    });

    it.each([
      ['tipo', [makePhoto('laudo.pdf', { type: 'application/pdf' })], /"laudo\.pdf" não é aceito/],
      ['extensão que não combina com o tipo', [makePhoto('rua.exe')], /"rua\.exe" não é aceito/],
      ['tamanho', [makePhoto('grande.jpg', { size: MAX_SIZE + 1 })], /"grande\.jpg" passa de 5 MB/],
      ['arquivo vazio', [makePhoto('vazia.jpg', { size: 0 })], /"vazia\.jpg" está vazio/],
      ['quantidade', ['1', '2', '3', '4'].map((n) => makePhoto(`${n}.jpg`)), /no máximo 3 fotos\. Você escolheu 4\./],
    ])('rejeita %s com mensagem ligada ao campo e no resumo', async (_case, files, message) => {
      const user = setup();
      const { container } = renderPage();
      await fillValidForm(user);
      await user.upload(photosInput(), files);

      await user.click(submitButton());

      const summary = screen.getByRole('group', { name: /Corrija os campos/ });
      expect(summary).toHaveFocus();
      expect(within(summary).getByRole('link', { name: message })).toHaveAttribute('href', '#fotos');
      expect(photosInput()).toHaveAttribute('aria-invalid', 'true');
      expect(photosInput()).toHaveAccessibleDescription(message);
      expect(screen.queryByText(SENT_MESSAGE)).not.toBeInTheDocument();
      await expectNoA11yViolations(container);
    });

    it('lista as fotos e, ao remover a que sobra, libera o envio', async () => {
      const user = setup();
      renderPage();
      await fillValidForm(user);
      await user.upload(
        photosInput(),
        ['1', '2', '3', '4'].map((n) => makePhoto(`${n}.jpg`)),
      );
      await user.click(submitButton());

      await user.click(screen.getByRole('button', { name: 'Remover 2.jpg' }));

      const list = screen.getByRole('list', { name: '3 arquivos escolhidos.' });
      expect(within(list).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
        expect.stringContaining('1.jpg'),
        expect.stringContaining('3.jpg'),
        expect.stringContaining('4.jpg'),
      ]);
      expect(photosInput()).toHaveFocus();
      expect(photosInput()).not.toHaveAttribute('aria-invalid');

      await user.click(submitButton());

      expect(await screen.findByText(SENT_MESSAGE)).toBeVisible();
    });

    it('não lê, não pré-visualiza, não envia nem guarda as fotos', async () => {
      const readSpies = ['readAsArrayBuffer', 'readAsBinaryString', 'readAsDataURL', 'readAsText'].map((method) =>
        vi.spyOn(FileReader.prototype, method),
      );
      const fetchSpy = vi.fn();
      vi.stubGlobal('fetch', fetchSpy);
      const objectUrlSpy = vi.fn(); // o jsdom não implementa createObjectURL
      vi.stubGlobal('URL', Object.assign(class extends URL {}, { createObjectURL: objectUrlSpy }));
      const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'send');
      const storageSpy = vi.spyOn(Storage.prototype, 'setItem');
      const photo = makePhoto('rua.jpg');
      const contentSpies = ['arrayBuffer', 'text', 'stream', 'slice'].map((method) => {
        const spy = vi.fn();
        Object.defineProperty(photo, method, { value: spy });
        return spy;
      });
      const user = setup();
      renderPage();
      await fillValidForm(user);

      await user.upload(photosInput(), photo);
      await user.click(submitButton());
      await screen.findByText(SENT_MESSAGE);

      for (const spy of [...readSpies, ...contentSpies, fetchSpy, objectUrlSpy, xhrSpy, storageSpy]) {
        expect(spy).not.toHaveBeenCalled();
      }
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });
  });
});
