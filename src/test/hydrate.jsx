import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';

/**
 * Hidrata no jsdom um HTML pré-renderizado (renderToString) e espia o `console.error`,
 * para provar que não há diferença entre o servidor e o navegador.
 * Devolve o contêiner, os erros recuperáveis, o espião e `cleanup()` (desmonta, remove e restaura).
 */
export async function hydratePrerendered(html, element, { silenceConsole = false } = {}) {
  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.append(container);

  const recoverableErrors = [];
  const consoleError = vi.spyOn(console, 'error');
  if (silenceConsole) consoleError.mockImplementation(() => {});

  let root;
  await act(async () => {
    root = hydrateRoot(container, element, {
      onRecoverableError: (error) => recoverableErrors.push(error),
    });
  });

  const cleanup = () => {
    act(() => root.unmount());
    container.remove();
    consoleError.mockRestore();
  };
  return { container, recoverableErrors, consoleError, cleanup };
}
