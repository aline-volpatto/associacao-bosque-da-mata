import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expectNoA11yViolations } from '../../test/a11y.js';
import PasswordField from './PasswordField.jsx';

function Example({ onSubmit, ...props }) {
  const [value, setValue] = useState('');
  return (
    <form
      aria-label="Teste"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.();
      }}
    >
      <PasswordField
        id="senha"
        label="Senha"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        {...props}
      />
      <button type="submit">Enviar</button>
    </form>
  );
}

const input = () => screen.getByLabelText(/^Senha/);
const toggle = () => screen.getByRole('button', { name: /^(Mostrar|Esconder) senha$/ });

describe('PasswordField', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('começa com a senha escondida, sem salvar nem corrigir', () => {
    render(<Example />);
    expect(input()).toHaveAttribute('type', 'password');
    expect(input()).toHaveAttribute('autocomplete', 'off');
    expect(input()).toHaveAttribute('autocapitalize', 'none');
    expect(input()).toHaveAttribute('autocorrect', 'off');
    expect(input()).toHaveAttribute('spellcheck', 'false');
    expect(toggle()).toHaveAccessibleName('Mostrar senha');
    expect(toggle()).toHaveAttribute('type', 'button');
    expect(toggle()).toHaveAttribute('aria-controls', 'senha');
  });

  it('alterna o tipo, o nome e o ícone, mantendo o que foi digitado', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.type(input(), 'senha-teste-1');
    const closedIcon = toggle().innerHTML;
    expect(toggle().querySelector('svg')).toHaveAttribute('aria-hidden', 'true');

    await user.click(toggle());
    expect(input()).toHaveAttribute('type', 'text');
    expect(input()).toHaveValue('senha-teste-1');
    expect(toggle()).toHaveAccessibleName('Esconder senha');
    expect(toggle().innerHTML).not.toBe(closedIcon);

    await user.click(toggle());
    expect(input()).toHaveAttribute('type', 'password');
    expect(toggle()).toHaveAccessibleName('Mostrar senha');
    expect(toggle().innerHTML).toBe(closedIcon);
  });

  it('funciona com Enter e espaço, sem enviar o formulário nem guardar nada', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const storage = vi.spyOn(Storage.prototype, 'setItem');
    render(<Example onSubmit={onSubmit} />);

    await user.tab();
    expect(input()).toHaveFocus();
    await user.tab();
    expect(toggle()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(input()).toHaveAttribute('type', 'text');
    await user.keyboard(' ');
    expect(input()).toHaveAttribute('type', 'password');

    expect(onSubmit).not.toHaveBeenCalled();
    expect(storage).not.toHaveBeenCalled();
  });

  it('liga dica e erro ao campo, sem violações de acessibilidade', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Example required hint="Dica da senha." error="Preencha a senha." />,
    );
    expect(input()).toHaveAccessibleDescription(/Dica da senha\. Erro: Preencha a senha\./);
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(input()).toHaveAttribute('aria-required', 'true');
    await expectNoA11yViolations(container);

    await user.click(toggle());
    await expectNoA11yViolations(container);
  });
});
