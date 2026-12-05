import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { z } from 'zod';
import { collectErrors, useZodForm } from './useZodForm.js';
import { facaParteSchema, loginSchema, ocorrenciaSchema } from '../lib/validation/schemas.js';

/** Formulário mínimo de teste: mostra erros por campo e o resumo, sem a UI da AB-015. */
function LoginForm({ onValid }) {
  const { values, errors, errorList, submitCount, handleChange, handleSubmit, reset } = useZodForm(loginSchema, {
    email: '',
    senha: '',
  });
  return (
    <form noValidate onSubmit={handleSubmit(onValid)}>
      <p data-testid="tentativas">{submitCount}</p>
      {errorList.length > 0 && (
        <ul aria-label="Erros">
          {errorList.map((item) => (
            <li key={item.field}>{item.message}</li>
          ))}
        </ul>
      )}
      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" value={values.email} onChange={handleChange} />
      {errors.email && <p id="email-erro">{errors.email}</p>}
      <label htmlFor="senha">Senha</label>
      <input id="senha" name="senha" type="password" value={values.senha} onChange={handleChange} />
      {errors.senha && <p>{errors.senha}</p>}
      <button type="submit">Entrar</button>
      <button type="button" onClick={reset}>
        Limpar
      </button>
    </form>
  );
}

describe('useZodForm', () => {
  it('não mostra erros antes da primeira tentativa de envio', async () => {
    const user = userEvent.setup();
    render(<LoginForm onValid={vi.fn()} />);
    await user.type(screen.getByLabelText('E-mail'), 'invalido');
    expect(screen.queryByRole('list', { name: 'Erros' })).not.toBeInTheDocument();
  });

  it('envio inválido: não chama onValid e mostra erros por campo e no resumo, em ordem', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();
    render(<LoginForm onValid={onValid} />);
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(onValid).not.toHaveBeenCalled();
    const items = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(items).toEqual(['Preencha o e-mail.', 'Preencha a senha.']);
    expect(screen.getByTestId('tentativas')).toHaveTextContent('1');
  });

  it('collectErrors devolve field e fieldId iguais à chave do esquema', () => {
    const { errorList, errors } = collectErrors(loginSchema.safeParse({ email: '', senha: '' }));
    expect(errorList).toEqual([
      { field: 'email', fieldId: 'email', message: 'Preencha o e-mail.' },
      { field: 'senha', fieldId: 'senha', message: 'Preencha a senha.' },
    ]);
    expect(errors).toEqual({ email: 'Preencha o e-mail.', senha: 'Preencha a senha.' });
  });

  it('depois da tentativa, os erros acompanham a digitação', async () => {
    const user = userEvent.setup();
    render(<LoginForm onValid={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.type(screen.getByLabelText('E-mail'), 'morador@');
    expect(screen.getAllByText(/e-mail válido/)).toHaveLength(2);
    await user.type(screen.getByLabelText('E-mail'), 'exemplo.com');
    expect(screen.queryByText(/e-mail/)).not.toBeInTheDocument();
    expect(screen.getAllByText('Preencha a senha.')).toHaveLength(2);
  });

  it('envio válido: chama onValid uma vez com os dados já tratados pelo esquema', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();
    render(<LoginForm onValid={onValid} />);
    await user.type(screen.getByLabelText('E-mail'), '  morador@exemplo.com ');
    await user.type(screen.getByLabelText('Senha'), 'segredo');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(onValid).toHaveBeenCalledTimes(1);
    expect(onValid.mock.calls[0][0]).toEqual({ email: 'morador@exemplo.com', senha: 'segredo' });
    expect(screen.queryByRole('list', { name: 'Erros' })).not.toBeInTheDocument();
  });

  it('reset volta aos valores iniciais e esconde os erros', async () => {
    const user = userEvent.setup();
    render(<LoginForm onValid={vi.fn()} />);
    await user.type(screen.getByLabelText('E-mail'), 'x');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await user.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(screen.getByLabelText('E-mail')).toHaveValue('');
    expect(screen.queryByRole('list', { name: 'Erros' })).not.toBeInTheDocument();
    expect(screen.getByTestId('tentativas')).toHaveTextContent('0');
  });

  it('lê grupos de caixas como lista e caixa única como booleano', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();
    const schema = facaParteSchema.extend({ aceite: z.boolean() });
    function Grupo() {
      const { values, handleChange, handleSubmit } = useZodForm(schema, {
        areas: [],
        dias: ['dias-uteis'],
        turnos: ['manha'],
        aceite: false,
      });
      return (
        <form onSubmit={handleSubmit(onValid)}>
          {['eventos', 'comunicacao'].map((area) => (
            <label key={area}>
              <input
                type="checkbox"
                name="areas"
                value={area}
                checked={values.areas.includes(area)}
                onChange={handleChange}
              />
              {area}
            </label>
          ))}
          <label>
            <input type="checkbox" name="aceite" checked={values.aceite} onChange={handleChange} />
            aceite
          </label>
          <button type="submit">Enviar</button>
        </form>
      );
    }
    render(<Grupo />);
    await user.click(screen.getByLabelText('eventos'));
    await user.click(screen.getByLabelText('comunicacao'));
    await user.click(screen.getByLabelText('eventos'));
    await user.click(screen.getByLabelText('aceite'));
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onValid.mock.calls[0][0]).toMatchObject({ areas: ['comunicacao'], aceite: true });
  });

  it('lê arquivos do campo de upload como lista e valida pelas regras de fotos', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onValid = vi.fn();
    function Fotos() {
      const { handleChange, handleSubmit, errors } = useZodForm(ocorrenciaSchema.pick({ fotos: true }), {});
      return (
        <form onSubmit={handleSubmit(onValid)}>
          <label htmlFor="fotos">Fotos</label>
          <input id="fotos" name="fotos" type="file" multiple onChange={handleChange} />
          {errors.fotos && <p>{errors.fotos}</p>}
          <button type="submit">Enviar</button>
        </form>
      );
    }
    render(<Fotos />);
    const gif = new File(['x'], 'animacao.gif', { type: 'image/gif' });
    await user.upload(screen.getByLabelText('Fotos'), gif);
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onValid).not.toHaveBeenCalled();
    expect(screen.getByText(/"animacao.gif" não é aceito/)).toBeInTheDocument();

    const png = new File(['x'], 'buraco.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText('Fotos'), png);
    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onValid).toHaveBeenCalledTimes(1);
    expect(onValid.mock.calls[0][0].fotos).toEqual([png]);
  });
});
