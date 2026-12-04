import { render, screen } from '@testing-library/react';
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

  it('ignora runOnly de quem chama e mantém as regras WCAG', async () => {
    const { container } = render(
      <main>
        <img src="/arvore.png" />
      </main>,
    );

    await expect(
      expectNoA11yViolations(container, { runOnly: { type: 'rule', values: ['region'] } }),
    ).rejects.toThrow(/image-alt/);
  });

  it('recusa desligar uma regra sem motivo', async () => {
    const { container } = render(<main />);

    await expect(
      expectNoA11yViolations(container, { rules: { 'image-alt': { enabled: false } } }),
    ).rejects.toThrow('a regra "image-alt" foi desligada sem motivo');
  });

  it('aceita desligar uma regra quando o motivo é informado', async () => {
    const { container } = render(
      <main>
        <img src="/arvore.png" />
      </main>,
    );

    await expect(
      expectNoA11yViolations(container, {
        rules: { 'image-alt': { enabled: false, reason: 'exemplo de exceção documentada' } },
      }),
    ).resolves.toBeUndefined();
  });
});

describe('App', () => {
  it('não tem violações de acessibilidade', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByRole('heading', { level: 1 });
    await expectNoA11yViolations(container);
  });
});
