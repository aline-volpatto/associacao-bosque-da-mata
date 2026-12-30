import { StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { BrowserRouter, StaticRouter } from 'react-router-dom';
import App from '../../App.jsx';
import { expectNoA11yViolations } from '../../test/a11y.js';

const HOME = 'Associação Moradores Bosque da Mata';

// BrowserRouter de propósito: a decisão de voltar usa o histórico real do navegador.
function openAt(path) {
  window.history.replaceState(null, '', path);
  return render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  );
}

const backLink = () => screen.getByRole('link', { name: 'Voltar' });
const findHeading = (name) => screen.findByRole('heading', { level: 1, name });

// O foco vai para o título num efeito, depois de a página aparecer: achar o título não basta.
async function expectFocusedHeading(name) {
  const heading = await findHeading(name);
  await waitFor(() => expect(heading).toHaveFocus());
}

async function goThroughMenu(user, label) {
  await user.click(screen.getByRole('button', { name: 'Menu' }));
  await user.click(screen.getByRole('link', { name: label }));
}

describe('Seta Voltar', () => {
  beforeAll(() => {
    // O jsdom não implementa o <dialog> modal usado pelo menu.
    HTMLDialogElement.prototype.showModal ??= function showModal() {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function close() {
      this.open = false;
    };
  });

  afterEach(() => vi.restoreAllMocks());

  it('não aparece no Início', () => {
    openAt('/');
    expect(screen.queryByRole('link', { name: 'Voltar' })).not.toBeInTheDocument();
  });

  it.each(['/quem-somos', '/calendario/', '/espaco-pet/registrar', '/rota-que-nao-existe'])(
    'aparece no topo do conteúdo em %s',
    (path) => {
      openAt(path);
      expect(screen.getByRole('main').firstElementChild).toBe(backLink());
    },
  );

  it('volta à página anterior do site e leva o foco ao título dela', async () => {
    const user = userEvent.setup();
    openAt('/quem-somos');
    await goThroughMenu(user, 'Código de conduta');

    await user.click(backLink());

    await expectFocusedHeading('Quem somos');
    expect(window.location.pathname).toBe('/quem-somos');
  });

  it('leva ao Início quem abriu o endereço direto, sem usar o histórico do navegador', async () => {
    const go = vi.spyOn(window.history, 'go');
    const user = userEvent.setup();
    openAt('/quem-somos');

    await user.click(backLink());

    await expectFocusedHeading(HOME);
    expect(window.location.pathname).toBe('/');
    expect(go).not.toHaveBeenCalled();
  });

  it('não sai do site depois de a busca reescrever o endereço da primeira entrada', async () => {
    const go = vi.spyOn(window.history, 'go');
    const user = userEvent.setup();
    openAt('/servicos-do-bosque');
    await user.type(screen.getByRole('searchbox'), 'bolo');
    expect(window.location.search).toBe('?q=bolo');

    await user.click(backLink());

    expect(await findHeading(HOME)).toBeInTheDocument();
    expect(go).not.toHaveBeenCalled();
  });

  it('volta uma página só no clique duplo', () => {
    openAt('/quem-somos');
    window.history.replaceState({ idx: 1 }, '');
    const go = vi.spyOn(window.history, 'go').mockImplementation(() => {});

    fireEvent.click(backLink(), { detail: 1 });
    fireEvent.click(backLink(), { detail: 2 });

    expect(go).toHaveBeenCalledTimes(1);
    expect(go).toHaveBeenCalledWith(-1);
  });

  it('pede para voltar uma vez só com o Enter repetido antes de a rota mudar', async () => {
    const user = userEvent.setup();
    openAt('/quem-somos');
    window.history.replaceState({ idx: 1 }, '');
    const go = vi.spyOn(window.history, 'go').mockImplementation(() => {});

    backLink().focus();
    await user.keyboard('{Enter}{Enter}{Enter}');

    expect(go).toHaveBeenCalledTimes(1);

    // Página restaurada do cache do navegador: a seta volta a responder.
    fireEvent(window, new Event('pageshow'));
    await user.keyboard('{Enter}');

    expect(go).toHaveBeenCalledTimes(2);
  });

  it('libera a seta quando a rota muda', async () => {
    const user = userEvent.setup();
    openAt('/quem-somos');
    await goThroughMenu(user, 'Código de conduta');
    await goThroughMenu(user, 'Fotos');
    const go = vi.spyOn(window.history, 'go');

    await user.click(backLink());
    await findHeading('Código de conduta');
    await user.click(backLink());

    expect(await findHeading('Quem somos')).toBeInTheDocument();
    expect(go).toHaveBeenCalledTimes(2);
  });

  it.each(['ctrlKey', 'metaKey', 'shiftKey'])(
    'deixa o "Pular para o conteúdo" com o navegador quando há %s',
    (modifier) => {
      openAt('/quem-somos');
      const skip = screen.getByRole('link', { name: 'Pular para o conteúdo' });

      const notPrevented = fireEvent.click(skip, { [modifier]: true });

      expect(notPrevented).toBe(true);
      expect(screen.getByRole('main')).not.toHaveFocus();
    },
  );

  it('não é desviada pelo "Pular para o conteúdo", que não cria entrada no histórico', async () => {
    const user = userEvent.setup();
    openAt('/quem-somos');
    await goThroughMenu(user, 'Código de conduta');

    await user.click(screen.getByRole('link', { name: 'Pular para o conteúdo' }));
    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.hash).toBe('');
    await user.click(backLink());

    expect(await findHeading('Quem somos')).toBeInTheDocument();
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = openAt('/codigo-de-conduta');
    await expectNoA11yViolations(container);
  });

  it('hidrata o HTML pré-renderizado sem aviso no console', async () => {
    const error = vi.spyOn(console, 'error');
    const onRecoverableError = vi.fn();
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = renderToString(
      <StrictMode>
        <StaticRouter location="/codigo-de-conduta">
          <App />
        </StaticRouter>
      </StrictMode>,
    );
    window.history.replaceState(null, '', '/codigo-de-conduta');

    let root;
    await act(async () => {
      root = hydrateRoot(
        container,
        <StrictMode>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </StrictMode>,
        { onRecoverableError },
      );
    });

    expect(container.querySelector('.back-link')).toHaveAttribute('href', '/');
    expect(error).not.toHaveBeenCalled();
    expect(onRecoverableError).not.toHaveBeenCalled();

    act(() => root.unmount());
    container.remove();
  });
});
