import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { submitExemplo } from '../../services/formularios.js';
import { expectNoA11yViolations } from '../../test/a11y.js';
import ExampleFormNotice, { ExampleSubmitStatus } from './ExampleFormNotice.jsx';

const NOTICE = /este formulário é um exemplo e ainda vai entrar em funcionamento\. nenhum dado é enviado nem guardado\./i;
const AFTER_SUBMIT = 'Formulário de exemplo: nada foi enviado. Ele entra em funcionamento em breve.';

// Formulário mínimo, como as páginas da Onda 3 vão usar os componentes.
function FormularioDeExemplo() {
  const [status, setStatus] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await submitExemplo();
    setStatus(result.status);
  }

  return (
    <form aria-label="Teste" aria-describedby="aviso-exemplo" onSubmit={handleSubmit}>
      <ExampleFormNotice id="aviso-exemplo" />
      <button type="submit">Enviar</button>
      <ExampleSubmitStatus status={status} />
    </form>
  );
}

describe('ExampleFormNotice', () => {
  it('mostra o aviso visível de formulário de exemplo, com selo textual', () => {
    render(<ExampleFormNotice />);
    const notice = screen.getByRole('note');
    expect(notice).toHaveTextContent(NOTICE);
    expect(notice).toHaveTextContent('Formulário de exemplo');
  });

  it('liga o aviso ao formulário por aria-describedby', () => {
    render(<FormularioDeExemplo />);
    expect(screen.getByRole('form', { name: 'Teste' })).toHaveAccessibleDescription(NOTICE);
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(<FormularioDeExemplo />);
    await expectNoA11yViolations(container);
  });
});

describe('ExampleSubmitStatus', () => {
  it('fica no DOM vazio antes do envio, pronto para anunciar', () => {
    render(<ExampleSubmitStatus status={null} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('não mostra nada para status desconhecido', () => {
    render(<ExampleSubmitStatus status="qualquer-coisa" />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('anuncia na região viva que nada foi enviado depois do envio de exemplo', async () => {
    const user = userEvent.setup();
    const { container } = render(<FormularioDeExemplo />);
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();

    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    // É o mesmo elemento de antes: a região já existia, então o leitor de tela anuncia a mudança.
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent(AFTER_SUBMIT);
    await expectNoA11yViolations(container);
  });
});
