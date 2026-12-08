import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
  const [attempt, setAttempt] = useState(0);

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await submitExemplo();
    setStatus(result.status);
    setAttempt((n) => n + 1);
  }

  return (
    <form aria-label="Teste" aria-describedby="aviso-exemplo" onSubmit={handleSubmit}>
      <ExampleFormNotice id="aviso-exemplo" />
      <button type="submit">Enviar</button>
      <ExampleSubmitStatus status={status} attempt={attempt} />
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

  it('mostra o complemento (children) depois do texto padrão', () => {
    render(
      <ExampleFormNotice>
        <p>Nenhum arquivo é lido.</p>
      </ExampleFormNotice>,
    );
    const notice = screen.getByRole('note');
    expect(notice).toHaveTextContent(NOTICE);
    expect(notice.textContent).toMatch(/guardado\.Nenhum arquivo é lido\.$/);
  });

  // O jsdom não calcula layout: a regra é conferida no próprio CSS.
  it('empilha selo e texto, alinhados à esquerda, em qualquer largura', () => {
    const css = readFileSync(resolve('src/components/ExampleFormNotice/ExampleFormNotice.css'), 'utf8');
    const rule = css.match(/\.example-form-notice \{[^}]*\}/)[0];
    expect(rule).toMatch(/display: flex;/);
    expect(rule).toMatch(/flex-direction: column;/);
    expect(rule).toMatch(/align-items: flex-start;/);
    expect(css).not.toMatch(/@media|flex-basis|flex-wrap|text-align/);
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

  it('usa a mensagem própria no lugar da mensagem do status', () => {
    render(<ExampleSubmitStatus status="indisponivel" message="Aviso de exemplo: ninguém foi avisado." />);
    expect(screen.getByRole('status')).toHaveTextContent('Aviso de exemplo: ninguém foi avisado.');
    expect(screen.getByRole('status')).not.toHaveTextContent(AFTER_SUBMIT);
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

  it('recria o texto a cada envio, para o leitor de tela anunciar de novo', async () => {
    const user = userEvent.setup();
    render(<FormularioDeExemplo />);
    const status = screen.getByRole('status');
    const button = screen.getByRole('button', { name: 'Enviar' });

    await user.click(button);
    const firstMessage = status.firstChild;
    await user.click(button);

    expect(status).toHaveTextContent(AFTER_SUBMIT);
    expect(status.firstChild).not.toBe(firstMessage);
  });
});
