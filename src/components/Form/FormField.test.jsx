import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '../../test/a11y.js';
import FormField from './FormField.jsx';
import CheckboxField from './CheckboxField.jsx';

const ASSUNTOS = [
  { value: 'infraestrutura', label: 'Infraestrutura e vias' },
  { value: 'outro', label: 'Outro' },
];

function ControlledField(props) {
  const [value, setValue] = useState('');
  return <FormField value={value} onChange={(event) => setValue(event.target.value)} {...props} />;
}

describe('FormField', () => {
  it('liga o rótulo visível ao campo e indica obrigatório em texto', () => {
    render(<ControlledField id="email" label="E-mail" type="email" required />);

    const input = screen.getByLabelText(/E-mail/);
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(screen.getByText('(obrigatório)')).toBeVisible();
  });

  it('sem erro: só a dica descreve o campo e ele não fica inválido', () => {
    render(<ControlledField id="endereco" label="Endereço da ocorrência" hint="Rua e número, se souber." />);

    const input = screen.getByRole('textbox', { name: 'Endereço da ocorrência' });
    expect(input).toHaveAccessibleDescription('Rua e número, se souber.');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('com erro: marca aria-invalid e o leitor de tela lê dica e erro', () => {
    render(
      <ControlledField id="endereco" label="Endereço da ocorrência" hint="Rua e número." error="Informe o endereço." />,
    );

    const input = screen.getByRole('textbox', { name: 'Endereço da ocorrência' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'endereco-dica endereco-erro');
    expect(input).toHaveAccessibleDescription('Rua e número. Erro: Informe o endereço.');
  });

  it('é controlado: repassa o que a pessoa digita', async () => {
    const user = userEvent.setup();
    render(<ControlledField id="referencia" label="Referência" placeholder="perto do..." />);

    const input = screen.getByRole('textbox', { name: 'Referência' });
    await user.type(input, 'perto da lagoa');
    expect(input).toHaveValue('perto da lagoa');
  });

  it('senha usa current-password por padrão e aceita new-password no cadastro', () => {
    render(
      <>
        <ControlledField id="senha-login" label="Senha" type="password" />
        <ControlledField id="senha-cadastro" label="Nova senha" type="password" autoComplete="new-password" />
        <ControlledField id="nome" label="Nome" />
      </>,
    );

    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'current-password');
    expect(screen.getByLabelText('Nova senha')).toHaveAttribute('autocomplete', 'new-password');
    expect(screen.getByLabelText('Nome')).not.toHaveAttribute('autocomplete');
  });

  it('renderiza área de texto', async () => {
    const user = userEvent.setup();
    render(<ControlledField id="relato" label="Relato" as="textarea" />);

    const textarea = screen.getByRole('textbox', { name: 'Relato' });
    expect(textarea.tagName).toBe('TEXTAREA');
    await user.type(textarea, 'Buraco na rua');
    expect(textarea).toHaveValue('Buraco na rua');
  });

  it('renderiza lista de seleção com opção vazia inicial e permite escolher pelo teclado', async () => {
    const user = userEvent.setup();
    render(<ControlledField id="assunto" label="Assunto" as="select" options={ASSUNTOS} required />);

    const select = screen.getByRole('combobox', { name: /Assunto/ });
    expect(select).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Selecione uma opção' })).toBeInTheDocument();
    await user.selectOptions(select, 'outro');
    expect(select).toHaveValue('outro');
  });

  it('não tem violações de acessibilidade, com e sem erros', async () => {
    const { container, rerender } = render(
      <form>
        <FormField id="nome" label="Nome" value="" onChange={() => {}} hint="Como prefere ser chamado." />
        <FormField id="assunto" label="Assunto" as="select" options={ASSUNTOS} value="" onChange={() => {}} required />
        <FormField id="relato" label="Relato" as="textarea" value="" onChange={() => {}} />
        <FormField id="senha" label="Senha" type="password" value="" onChange={() => {}} autoComplete="new-password" />
      </form>,
    );
    await expectNoA11yViolations(container);

    rerender(
      <form>
        <FormField id="nome" label="Nome" value="" onChange={() => {}} hint="Como prefere." error="Informe o nome." />
        <FormField
          id="assunto"
          label="Assunto"
          as="select"
          options={ASSUNTOS}
          value=""
          onChange={() => {}}
          required
          error="Escolha um assunto."
        />
        <FormField id="relato" label="Relato" as="textarea" value="" onChange={() => {}} error="Conte o que houve." />
        <FormField id="telefone" label="Telefone" type="tel" value="" onChange={() => {}} error="Telefone inválido." />
      </form>,
    );
    await expectNoA11yViolations(container);
  });
});

describe('CheckboxField', () => {
  function ControlledCheckbox(props) {
    const [checked, setChecked] = useState(false);
    return <CheckboxField checked={checked} onChange={(event) => setChecked(event.target.checked)} {...props} />;
  }

  it('marca e desmarca pelo teclado e pelo rótulo', async () => {
    const user = userEvent.setup();
    render(<ControlledCheckbox id="voluntario" label="Quero ser voluntário" />);

    const checkbox = screen.getByRole('checkbox', { name: 'Quero ser voluntário' });
    await user.tab();
    expect(checkbox).toHaveFocus();
    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
    await user.click(screen.getByText('Quero ser voluntário'));
    expect(checkbox).not.toBeChecked();
  });

  it('associa o erro e não tem violações de acessibilidade', async () => {
    const { container } = render(
      <ControlledCheckbox id="aceite" label="Li o aviso" required hint="Obrigatório para continuar." error="Marque." />,
    );

    const checkbox = screen.getByRole('checkbox', { name: /Li o aviso/ });
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription('Obrigatório para continuar. Erro: Marque.');
    await expectNoA11yViolations(container);
  });
});
