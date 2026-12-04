import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { expectNoA11yViolations } from './a11y.js';

describe('expectNoA11yViolations', () => {
  it('falha com mensagem legível quando há violação', async () => {
    const { container } = render(
      <main>
        <img src="/arvore.png" />
        <button type="button" />
      </main>,
    );

    const error = await expectNoA11yViolations(container).catch((e) => e);

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toMatch(/^Acessibilidade: 2 violações encontrada\(s\) pelo axe\./);
    expect(error.message).toContain('• image-alt (impacto: critical)');
    expect(error.message).toContain('• button-name (impacto: critical)');
    expect(error.message).toContain('Elementos:');
    expect(error.message).toMatch(/- img\b/);
    expect(error.message).toMatch(/- button\b/);
  });

  it('passa quando a marcação é acessível', async () => {
    const { container } = render(
      <main>
        <h1>Título</h1>
        <img src="/arvore.png" alt="Árvore do bosque" />
        <button type="button">Enviar</button>
      </main>,
    );

    await expect(expectNoA11yViolations(container)).resolves.toBeUndefined();
  });

});

describe('App', () => {
  it('não tem violações de acessibilidade', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    await expectNoA11yViolations(container);
  });
});
