import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exportPng } from './excalidraw-to-png.mjs';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];
const dir = mkdtempSync(join(tmpdir(), 'excalidraw-'));
const write = (name, content) => {
  const path = join(dir, name);
  writeFileSync(path, content);
  return path;
};

describe('exportPng', () => {
  it('gera o PNG ao lado do .excalidraw', () => {
    const input = write(
      'ok.excalidraw',
      JSON.stringify({
        type: 'excalidraw',
        elements: [{ id: 'r', type: 'rectangle', x: 0, y: 0, width: 40, height: 20, strokeColor: '#000' }],
      }),
    );
    const { outputPath, warnings } = exportPng(input);
    expect(outputPath).toBe(join(dir, 'ok.png'));
    expect([...readFileSync(outputPath).subarray(0, 4)]).toEqual(PNG_SIGNATURE);
    expect(warnings).toEqual([]);
  });

  it('recusa extensão diferente de .excalidraw', () => {
    expect(() => exportPng(write('x.json', '{}'))).toThrow('o arquivo precisa terminar em .excalidraw.');
  });

  it('explica quando o arquivo não existe', () => {
    expect(() => exportPng(join(dir, 'nao-existe.excalidraw'))).toThrow('arquivo não encontrado.');
  });

  it('explica quando o JSON é inválido', () => {
    expect(() => exportPng(write('ruim.excalidraw', '{ nao é json'))).toThrow('o conteúdo não é um JSON válido.');
  });
});
