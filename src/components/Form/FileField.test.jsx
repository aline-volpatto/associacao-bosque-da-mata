import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '../../test/a11y.js';
import FileField from './FileField.jsx';
import { formatFileSize } from './formatFileSize.js';

const HINT = 'Até 3 fotos JPG ou PNG, de até 5 MB cada.';

function makeFile(name, size, type = 'image/jpeg') {
  return new File(['x'.repeat(size)], name, { type, lastModified: 1 });
}

// O rótulo inclui o botão visual (aria-hidden); o nome acessível continua só "Anexar fotos".
const getInput = () => screen.getByLabelText(/^Anexar fotos/);

function ControlledFileField(props) {
  const [files, setFiles] = useState([]);
  return <FileField id="fotos" label="Anexar fotos" files={files} onChange={setFiles} hint={HINT} {...props} />;
}

describe('FileField', () => {
  it('liga rótulo e dica ao campo de arquivo', () => {
    render(<ControlledFileField accept="image/jpeg,image/png" multiple />);

    const input = getInput();
    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveAttribute('accept', 'image/jpeg,image/png');
    expect(input).toHaveAttribute('multiple');
    expect(input).toHaveAccessibleName('Anexar fotos');
    expect(input).toHaveAccessibleDescription(HINT);
    expect(input).toHaveClass('sr-only');
    expect(screen.getByText('Escolher arquivos')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Nenhum arquivo escolhido.');
  });

  it('o campo escondido continua alcançável pelo teclado', async () => {
    const user = userEvent.setup();
    render(<ControlledFileField />);

    await user.tab();
    expect(getInput()).toHaveFocus();
  });

  it('lista nome e tamanho dos arquivos escolhidos, somando novas escolhas sem repetir', async () => {
    const user = userEvent.setup();
    render(<ControlledFileField multiple />);
    const input = getInput();

    await user.upload(input, [makeFile('rua.jpg', 2048), makeFile('poste.png', 512, 'image/png')]);
    await user.upload(input, [makeFile('rua.jpg', 2048)]);

    const items = within(screen.getByRole('list', { name: '2 arquivos escolhidos.' })).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('rua.jpg');
    expect(items[0]).toHaveTextContent('2 KB');
    expect(items[1]).toHaveTextContent('poste.png');
    expect(items[1]).toHaveTextContent('512 bytes');
  });

  it('sem `multiple`, uma nova escolha substitui a anterior', async () => {
    const user = userEvent.setup();
    render(<ControlledFileField />);
    const input = getInput();

    await user.upload(input, makeFile('a.jpg', 10));
    await user.upload(input, makeFile('b.jpg', 10));

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('listitem')).toHaveTextContent('b.jpg');
  });

  it('remove um arquivo pelo teclado e devolve o foco ao campo', async () => {
    const user = userEvent.setup();
    render(<ControlledFileField multiple />);
    const input = getInput();
    await user.upload(input, [makeFile('rua.jpg', 100), makeFile('poste.jpg', 100)]);

    const remove = screen.getByRole('button', { name: 'Remover rua.jpg' });
    remove.focus();
    await user.keyboard('{Enter}');

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent('poste.jpg');
    expect(screen.queryByRole('button', { name: 'Remover rua.jpg' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('1 arquivo escolhido.');
    expect(input).toHaveFocus();
  });

  it('não lê nem pré-visualiza o conteúdo dos arquivos', async () => {
    const user = userEvent.setup();
    const readSpy = vi.spyOn(FileReader.prototype, 'readAsDataURL');
    const original = URL.createObjectURL; // o jsdom não implementa: costuma ser undefined
    const urlSpy = vi.fn();
    URL.createObjectURL = urlSpy;
    try {
      render(<ControlledFileField multiple />);
      await user.upload(getInput(), makeFile('rua.jpg', 100));

      expect(readSpy).not.toHaveBeenCalled();
      expect(urlSpy).not.toHaveBeenCalled();
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    } finally {
      readSpy.mockRestore();
      if (original === undefined) delete URL.createObjectURL;
      else URL.createObjectURL = original;
    }
  });

  it('associa o erro ao campo e não tem violações de acessibilidade, com e sem erro', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<FileField id="fotos" label="Anexar fotos" files={[]} onChange={() => {}} />);
    await expectNoA11yViolations(container);

    function WithError() {
      const [files, setFiles] = useState([]);
      return (
        <FileField
          id="fotos"
          label="Anexar fotos"
          files={files}
          onChange={setFiles}
          hint={HINT}
          error="Envie no máximo 3 fotos."
          multiple
        />
      );
    }
    rerender(<WithError />);
    await user.upload(getInput(), makeFile('rua.jpg', 100));

    const input = getInput();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(`${HINT} Erro: Envie no máximo 3 fotos.`);
    await expectNoA11yViolations(container);
  });
});

describe('formatFileSize', () => {
  it('formata bytes, KB e MB em português', () => {
    expect(formatFileSize(0)).toBe('0 bytes');
    expect(formatFileSize(1536)).toBe('1,5 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5 MB');
  });
});
