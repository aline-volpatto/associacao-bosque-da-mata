import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '../../test/a11y.js';
import ErrorSummary from './ErrorSummary.jsx';
import FormField from './FormField.jsx';

const ERRORS = [
  { fieldId: 'assunto', message: 'Escolha um assunto.' },
  { fieldId: 'relato', message: 'Conte o que aconteceu.' },
];

// Formulário mínimo: ao enviar vazio, mostra o sumário (nova chave a cada envio).
function ExampleForm() {
  const [submitCount, setSubmitCount] = useState(0);
  const errors = submitCount > 0 ? ERRORS : [];
  const errorFor = (id) => errors.find((error) => error.fieldId === id)?.message;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitCount((count) => count + 1);
      }}
    >
      <ErrorSummary key={submitCount} errors={errors} />
      <FormField id="assunto" label="Assunto" as="select" options={[]} value="" onChange={() => {}} error={errorFor('assunto')} />
      <FormField id="relato" label="Relato" as="textarea" value="" onChange={() => {}} error={errorFor('relato')} />
      <button type="submit">Enviar</button>
    </form>
  );
}

describe('ErrorSummary', () => {
  it('não renderiza nada sem erros', () => {
    const { container } = render(<ErrorSummary errors={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('aparece com título e um link por erro, apontando para o campo', () => {
    render(<ErrorSummary errors={ERRORS} />);

    const summary = screen.getByRole('group', { name: 'Corrija os campos abaixo para continuar' });
    expect(summary).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Escolha um assunto.' })).toHaveAttribute('href', '#assunto');
    expect(screen.getByRole('link', { name: 'Conte o que aconteceu.' })).toHaveAttribute('href', '#relato');
  });

  it('recebe o foco após um envio inválido, e de novo a cada novo envio', async () => {
    const user = userEvent.setup();
    render(<ExampleForm />);
    expect(screen.queryByRole('group')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(screen.getByRole('group', { name: /Corrija os campos/ })).toHaveFocus();

    await user.click(screen.getByRole('textbox', { name: 'Relato' }));
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(screen.getByRole('group', { name: /Corrija os campos/ })).toHaveFocus();
  });

  it('o link do sumário leva o foco ao campo com erro, pelo teclado', async () => {
    const user = userEvent.setup();
    render(<ExampleForm />);
    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    await user.tab();
    expect(screen.getByRole('link', { name: 'Escolha um assunto.' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('combobox', { name: 'Assunto' })).toHaveFocus();

    await user.click(screen.getByRole('link', { name: 'Conte o que aconteceu.' }));
    expect(screen.getByRole('textbox', { name: 'Relato' })).toHaveFocus();
  });

  it('não tem violações de acessibilidade com o formulário em erro', async () => {
    const user = userEvent.setup();
    const { container } = render(<ExampleForm />);
    await expectNoA11yViolations(container);

    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    await expectNoA11yViolations(container);
  });
});
