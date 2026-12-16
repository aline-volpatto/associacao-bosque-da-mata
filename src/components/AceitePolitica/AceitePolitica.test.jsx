import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { aceitePoliticaField } from '../../lib/validation/rules.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import AceitePolitica from './AceitePolitica.jsx';

function renderAceite(props = {}) {
  return render(
    <MemoryRouter>
      <AceitePolitica checked={false} onChange={() => {}} {...props} />
    </MemoryRouter>,
  );
}

describe('AceitePolitica', () => {
  it('é uma caixa obrigatória com o rótulo e o link para a política', () => {
    renderAceite();
    const box = screen.getByRole('checkbox', { name: /^Li e aceito a política de privacidade/ });
    expect(box).toHaveAttribute('aria-required', 'true');
    const link = screen.getByRole('link', { name: 'política de privacidade' });
    expect(link).toHaveAttribute('href', '/privacidade');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('liga a mensagem de erro à caixa', () => {
    renderAceite({ error: 'Marque a caixa para aceitar a política de privacidade.' });
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(box).toHaveAccessibleDescription(/Marque a caixa para aceitar/);
  });

  it('chama onChange ao marcar', async () => {
    const calls = [];
    renderAceite({ onChange: (event) => calls.push(event.target.checked) });
    await userEvent.setup().click(screen.getByRole('checkbox'));
    expect(calls).toEqual([true]);
  });

  it('o esquema só aceita a caixa marcada', () => {
    expect(aceitePoliticaField.safeParse(false).success).toBe(false);
    expect(aceitePoliticaField.safeParse(true).success).toBe(true);
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderAceite({ error: 'Erro de teste.' });
    await expectNoA11yViolations(container);
  });
});
