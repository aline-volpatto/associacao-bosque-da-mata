import { elementToSvg, excalidrawToSvg, getBounds } from './excalidraw-to-svg.mjs';

const base = { x: 10, y: 20, width: 100, height: 50, strokeColor: '#1d4428', strokeWidth: 2, backgroundColor: '#e6f0dc' };
const doc = (elements, appState = {}) => ({ type: 'excalidraw', elements, appState });

describe('elementToSvg', () => {
  it('converte retângulo com cantos arredondados e cores', () => {
    const svg = elementToSvg({ ...base, type: 'rectangle', roundness: { type: 3 } });
    expect(svg).toContain('<rect x="10" y="20" width="100" height="50" rx="12.5"');
    expect(svg).toContain('fill="#e6f0dc"');
    expect(svg).toContain('stroke="#1d4428"');
  });

  it('converte elipse pelo centro', () => {
    expect(elementToSvg({ ...base, type: 'ellipse' })).toContain('<ellipse cx="60" cy="45" rx="50" ry="25"');
  });

  it('converte losango em polígono', () => {
    expect(elementToSvg({ ...base, type: 'diamond' })).toContain('points="60,20 110,45 60,70 10,45"');
  });

  it('converte linha sem ponta e seta com ponta', () => {
    const line = { ...base, type: 'line', points: [[0, 0], [50, 0]] };
    expect(elementToSvg(line)).toContain('points="10,20 60,20"');
    expect(elementToSvg(line).match(/<polyline/g)).toHaveLength(1);
    const arrow = { ...line, type: 'arrow', endArrowhead: 'arrow' };
    expect(elementToSvg(arrow).match(/<polyline/g)).toHaveLength(2);
  });

  it('converte texto com várias linhas, escapando caracteres especiais', () => {
    const svg = elementToSvg({ ...base, type: 'text', text: 'A & B\n<C>', fontSize: 20, fontFamily: 2 });
    expect(svg).toContain('A &amp; B');
    expect(svg).toContain('&lt;C&gt;');
    expect(svg.match(/<tspan/g)).toHaveLength(2);
  });

  it('usa o raio adaptativo do Excalidraw (32 px em lados grandes)', () => {
    const svg = elementToSvg({ ...base, type: 'rectangle', width: 400, height: 300, roundness: { type: 3 } });
    expect(svg).toContain('rx="32"');
  });

  it('aplica a opacidade também à ponta da seta', () => {
    const svg = elementToSvg({ ...base, type: 'arrow', opacity: 50, points: [[0, 0], [50, 0]], endArrowhead: 'arrow' });
    expect(svg.match(/opacity="0.5"/g)).toHaveLength(2);
  });

  it('recusa valor numérico que não é número (impede injeção no SVG)', () => {
    expect(() => elementToSvg({ ...base, id: 'mal', type: 'rectangle', x: '1" onload="x' })).toThrow(
      'Elemento "mal": "x" precisa ser um número',
    );
    expect(() => elementToSvg({ ...base, id: 'p', type: 'line', points: [[0, '1"/><script>']] })).toThrow(/points\[0\]\[1\]/);
  });

  it('recusa elemento sem dimensões', () => {
    expect(() => elementToSvg({ id: 'r', type: 'rectangle', x: 0, y: 0 })).toThrow('"width" precisa ser um número');
  });

  it('devolve null para tipo não suportado', () => {
    expect(elementToSvg({ ...base, type: 'freedraw' })).toBeNull();
  });
});

describe('getBounds', () => {
  it('considera os pontos de linhas e setas', () => {
    const bounds = getBounds([
      { ...base, type: 'rectangle' },
      { ...base, type: 'arrow', x: 200, y: 0, points: [[0, 0], [30, 100]] },
    ]);
    expect(bounds).toEqual({ x: 10, y: 0, width: 220, height: 100 });
  });

  it('considera a rotação do elemento', () => {
    const bounds = getBounds([{ ...base, type: 'rectangle', x: 0, y: 0, width: 100, height: 100, angle: Math.PI / 4 }]);
    expect(bounds.width).toBeCloseTo(100 * Math.SQRT2);
  });
});

describe('excalidrawToSvg', () => {
  it('gera SVG com fundo do appState e ignora elementos apagados', () => {
    const { svg, warnings } = excalidrawToSvg(
      doc([{ ...base, id: 'r', type: 'rectangle' }, { ...base, id: 'x', type: 'ellipse', isDeleted: true }], { viewBackgroundColor: '#f6f8f4' }),
    );
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(svg).toContain('fill="#f6f8f4"');
    expect(svg).not.toContain('<ellipse');
    expect(warnings).toEqual([]);
  });

  it('avisa sobre elementos não suportados em vez de falhar em silêncio', () => {
    const { warnings } = excalidrawToSvg(doc([{ ...base, id: 'img1', type: 'image' }]));
    expect(warnings).toEqual(['Elemento "img1" do tipo "image" não é suportado e foi ignorado.']);
  });

  it('rejeita arquivo inválido com mensagem clara', () => {
    expect(() => excalidrawToSvg({ foo: 1 })).toThrow(/Arquivo inválido/);
  });
});
