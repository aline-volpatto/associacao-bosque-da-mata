import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '../../test/a11y.js';
import ErrorSummary from './ErrorSummary.jsx';
import FormField from './FormField.jsx';

// Formulário mínimo com validação ao vivo depois do primeiro envio, como fará o useZodForm.
function ExampleForm() {
  const [values, setValues] = useState({ assunto: '', relato: '' });
  const [submitCount, setSubmitCount] = useState(0);

  const errorList =
    submitCount === 0
      ? []
      : [
          !values.assunto && { field: 'assunto', message: 'Escolha um assunto.' },
          !values.relato && { field: 'relato', message: 'Conte o que aconteceu.' },
        ].filter(Boolean);
  const errorFor = (name) => errorList.find((error) => error.field === name)?.message;
  const update = (name) => (event) => setValues((current) => ({ ...current, [name]: event.target.value }));

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitCount((count) => count + 1);
      }}
    >
      <ErrorSummary errors={errorList} submitCount={submitCount} />
      <FormField
        id="assunto"
        label="Assunto"
        as="select"
        options={[{ value: 'outro', label: 'Outro' }]}
        value={values.assunto}
        onChange={update('assunto')}
        error={errorFor('assunto')}
      />
      <FormField id="relato" label="Relato" as="textarea" value={values.relato} onChange={update('relato')} error={errorFor('relato')} />
      <button type="submit">Enviar</button>
    </form>
  );
}

const getSummary = () => screen.getByRole('group', { name: /Corrija os campos/ });

describe('ErrorSummary', () => {
  it('não renderiza nada sem erros', () => {
    const { container } = render(<ErrorSummary errors={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('aceita o formato do useZodForm ({ field }) e também { fieldId }, com um link por campo', () => {
    const fields = (
      <>
        <input id="assunto" aria-label="Assunto" />
        <input id="relato" aria-label="Relato" />
      </>
    );
    const { rerender } = render(<>{fields}<ErrorSummary errors={[]} /></>);
    // O sumário aparece depois do envio, com os campos já na página.
    rerender(
      <>
        {fields}
        <ErrorSummary
          errors={[
            { field: 'assunto', message: 'Escolha um assunto.' },
            { fieldId: 'relato', message: 'Conte o que aconteceu.' },
          ]}
        />
      </>,
    );

    expect(getSummary()).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Escolha um assunto.' })).toHaveAttribute('href', '#assunto');
    expect(screen.getByRole('link', { name: 'Conte o que aconteceu.' })).toHaveAttribute('href', '#relato');
  });

  it('erro sem campo correspondente (ex.: _form) aparece como texto, sem link', () => {
    render(<ErrorSummary errors={[{ field: '_form', message: 'Não foi possível validar o formulário.' }]} />);

    expect(screen.getByText('Não foi possível validar o formulário.')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('recebe o foco após um envio inválido, e de novo a cada novo envio inválido', async () => {
    const user = userEvent.setup();
    render(<ExampleForm />);
    expect(screen.queryByRole('group')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(getSummary()).toHaveFocus();

    await user.click(screen.getByRole('textbox', { name: 'Relato' }));
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(getSummary()).toHaveFocus();
  });

  it('não rouba o foco enquanto a pessoa corrige e apaga o campo (WCAG 3.2.2)', async () => {
    const user = userEvent.setup();
    render(<ExampleForm />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Assunto' }), 'outro');
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(getSummary()).toHaveFocus();

    const relato = screen.getByRole('textbox', { name: 'Relato' });
    await user.click(relato);
    await user.type(relato, 'Buraco');
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    expect(relato).toHaveFocus();

    await user.clear(relato);
    expect(getSummary()).toBeInTheDocument();
    expect(relato).toHaveFocus();
  });

  it('o link do sumário leva o foco ao campo com erro, pelo teclado, sem mudar a URL', async () => {
    const user = userEvent.setup();
    render(<ExampleForm />);
    const urlBefore = window.location.href;
    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    await user.tab();
    expect(screen.getByRole('link', { name: 'Escolha um assunto.' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('combobox', { name: 'Assunto' })).toHaveFocus();

    await user.click(screen.getByRole('link', { name: 'Conte o que aconteceu.' }));
    expect(screen.getByRole('textbox', { name: 'Relato' })).toHaveFocus();
    expect(window.location.href).toBe(urlBefore);
  });

  it('não tem violações de acessibilidade com o formulário em erro', async () => {
    const user = userEvent.setup();
    const { container } = render(<ExampleForm />);
    await expectNoA11yViolations(container);

    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    await expectNoA11yViolations(container);
  });
});
