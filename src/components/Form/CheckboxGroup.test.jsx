import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '../../test/a11y.js';
import CheckboxGroup from './CheckboxGroup.jsx';
import ErrorSummary from './ErrorSummary.jsx';

const OPCOES = [
  { value: 'eventos', label: 'Eventos' },
  { value: 'limpeza', label: 'Limpeza' },
  { value: 'comunicacao', label: 'Comunicação' },
];

function ControlledGroup(props) {
  const [value, setValue] = useState([]);
  return (
    <>
      <CheckboxGroup id="areas" legend="Áreas de interesse" options={OPCOES} value={value} onChange={setValue} {...props} />
      <output data-testid="valor">{value.join(',')}</output>
    </>
  );
}

describe('CheckboxGroup', () => {
  it('agrupa as opções num fieldset com legenda e obrigatório em texto', () => {
    render(<ControlledGroup required />);

    const group = screen.getByRole('group', { name: /Áreas de interesse/ });
    expect(group.tagName).toBe('FIELDSET');
    expect(within(group).getByText('(obrigatório)')).toBeVisible();
    expect(within(group).getAllByRole('checkbox')).toHaveLength(3);
  });

  it('marca e desmarca pelo teclado, mantendo a ordem das opções', async () => {
    const user = userEvent.setup();
    render(<ControlledGroup />);

    await user.click(screen.getByRole('checkbox', { name: 'Comunicação' }));
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    expect(screen.getByRole('checkbox', { name: 'Eventos' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByTestId('valor')).toHaveTextContent('eventos,comunicacao');

    await user.click(screen.getByRole('checkbox', { name: 'Comunicação' }));
    expect(screen.getByTestId('valor')).toHaveTextContent(/^eventos$/);
  });

  it('liga dica e erro ao fieldset por aria-describedby', () => {
    render(<ControlledGroup hint="Escolha quantas quiser." error="Escolha pelo menos uma área." />);

    const group = screen.getByRole('group', { name: 'Áreas de interesse' });
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Escolha quantas quiser. Erro: Escolha pelo menos uma área.');
  });

  it('o primeiro item usa o id do grupo e é o alvo do link do sumário de erros', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<ControlledGroup />);
    // O sumário aparece depois do envio, com o grupo já na página.
    rerender(
      <>
        <ErrorSummary errors={[{ field: 'areas', message: 'Escolha pelo menos uma área.' }]} />
        <ControlledGroup error="Escolha pelo menos uma área." />
      </>,
    );

    expect(screen.getByRole('checkbox', { name: 'Eventos' })).toHaveAttribute('id', 'areas');
    await user.click(screen.getByRole('link', { name: 'Escolha pelo menos uma área.' }));
    expect(screen.getByRole('checkbox', { name: 'Eventos' })).toHaveFocus();
  });

  it('não tem violações de acessibilidade, com e sem erro', async () => {
    const { container, rerender } = render(<ControlledGroup hint="Escolha quantas quiser." />);
    await expectNoA11yViolations(container);

    rerender(<ControlledGroup hint="Escolha quantas quiser." error="Escolha pelo menos uma área." required />);
    await expectNoA11yViolations(container);
  });
});
