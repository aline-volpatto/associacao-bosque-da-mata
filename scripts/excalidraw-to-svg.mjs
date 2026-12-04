// Converte um documento .excalidraw em SVG (funções puras, sem dependências).
// Suporta: rectangle, ellipse, diamond, line, arrow e text. Outros tipos geram aviso.

const PADDING = 32;
const FONT_FAMILIES = {
  1: "'Virgil', 'Comic Sans MS', cursive",
  2: "Helvetica, Arial, sans-serif",
  3: "'Cascadia Code', Menlo, monospace",
};
const SUPPORTED = new Set(['rectangle', 'ellipse', 'diamond', 'line', 'arrow', 'text']);
// Raio "adaptativo" do Excalidraw: 25% do menor lado até 128 px; acima disso, 32 px fixos.
const ADAPTIVE_RADIUS = 32;
const PROPORTIONAL_RADIUS = 0.25;

/** Converte para número finito; qualquer outro valor é erro (impede injeção no SVG). */
function num(value, field, id) {
  const n = typeof value === 'number' ? value : Number.NaN;
  if (!Number.isFinite(n)) {
    throw new Error(`Elemento "${id}": "${field}" precisa ser um número (recebido: ${JSON.stringify(value)}).`);
  }
  return n;
}

/** Valida e normaliza os campos numéricos de um elemento suportado. */
export function normalizeElement(el) {
  const id = el.id ?? '?';
  const out = {
    ...el,
    x: num(el.x, 'x', id),
    y: num(el.y, 'y', id),
    width: num(el.width, 'width', id),
    height: num(el.height, 'height', id),
    angle: num(el.angle ?? 0, 'angle', id),
    strokeWidth: num(el.strokeWidth ?? 1, 'strokeWidth', id),
    opacity: num(el.opacity ?? 100, 'opacity', id),
  };
  if (el.type === 'text') {
    out.fontSize = num(el.fontSize ?? 20, 'fontSize', id);
    out.lineHeight = num(el.lineHeight ?? 1.25, 'lineHeight', id);
  }
  if (el.type === 'line' || el.type === 'arrow') {
    if (!Array.isArray(el.points) || el.points.length === 0) {
      throw new Error(`Elemento "${id}": "points" precisa ser uma lista de pares [x, y].`);
    }
    out.points = el.points.map((p, i) => {
      if (!Array.isArray(p) || p.length !== 2) throw new Error(`Elemento "${id}": ponto ${i} inválido.`);
      return [num(p[0], `points[${i}][0]`, id), num(p[1], `points[${i}][1]`, id)];
    });
  }
  return out;
}

function cornerRadius(el) {
  if (!el.roundness) return 0;
  const side = Math.min(el.width, el.height);
  if (el.roundness.type === 2) return side * PROPORTIONAL_RADIUS;
  return side <= ADAPTIVE_RADIUS / PROPORTIONAL_RADIUS ? side * PROPORTIONAL_RADIUS : ADAPTIVE_RADIUS;
}

const escapeXml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const fill = (el) => (el.backgroundColor && el.backgroundColor !== 'transparent' ? el.backgroundColor : 'none');

const strokeAttrs = (el) => {
  const dash = el.strokeStyle === 'dashed' ? ' stroke-dasharray="8 6"' : el.strokeStyle === 'dotted' ? ' stroke-dasharray="2 4"' : '';
  return `stroke="${escapeXml(el.strokeColor ?? '#000')}" stroke-width="${el.strokeWidth ?? 1}"${dash}`;
};

const opacity = (el) => (el.opacity < 100 ? ` opacity="${el.opacity / 100}"` : '');

function rotate(el, body) {
  if (!el.angle) return body;
  const cx = el.x + el.width / 2;
  const cy = el.y + el.height / 2;
  const deg = (el.angle * 180) / Math.PI;
  return `<g transform="rotate(${deg} ${cx} ${cy})">${body}</g>`;
}

function arrowHead(x1, y1, x2, y2, el) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = 12 + (el.strokeWidth ?? 1) * 2;
  const spread = Math.PI / 7;
  const a = [x2 - size * Math.cos(angle - spread), y2 - size * Math.sin(angle - spread)];
  const b = [x2 - size * Math.cos(angle + spread), y2 - size * Math.sin(angle + spread)];
  return `<polyline points="${a.join(',')} ${x2},${y2} ${b.join(',')}" fill="none" ${strokeAttrs(el)}${opacity(el)} stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** Converte um elemento em SVG; devolve null para tipos não suportados. */
export function elementToSvg(element) {
  if (!SUPPORTED.has(element.type)) return null;
  const el = normalizeElement(element);
  const common = `${strokeAttrs(el)}${opacity(el)}`;
  switch (el.type) {
    case 'rectangle': {
      const r = cornerRadius(el);
      return rotate(el, `<rect x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" rx="${r}" fill="${escapeXml(fill(el))}" ${common}/>`);
    }
    case 'ellipse':
      return rotate(el, `<ellipse cx="${el.x + el.width / 2}" cy="${el.y + el.height / 2}" rx="${el.width / 2}" ry="${el.height / 2}" fill="${escapeXml(fill(el))}" ${common}/>`);
    case 'diamond': {
      const { x, y, width: w, height: h } = el;
      const points = `${x + w / 2},${y} ${x + w},${y + h / 2} ${x + w / 2},${y + h} ${x},${y + h / 2}`;
      return rotate(el, `<polygon points="${points}" fill="${escapeXml(fill(el))}" ${common}/>`);
    }
    case 'line':
    case 'arrow': {
      const pts = el.points.map(([px, py]) => [el.x + px, el.y + py]);
      let body = `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" ${common} stroke-linecap="round" stroke-linejoin="round"/>`;
      if (el.type === 'arrow' && pts.length > 1) {
        const [x1, y1] = pts.at(-2);
        const [x2, y2] = pts.at(-1);
        if (el.endArrowhead !== null) body += arrowHead(x1, y1, x2, y2, el);
        if (el.startArrowhead) body += arrowHead(pts[1][0], pts[1][1], pts[0][0], pts[0][1], el);
      }
      return rotate(el, body);
    }
    case 'text': {
      const size = el.fontSize;
      const lineHeight = size * el.lineHeight;
      const anchor = el.textAlign === 'center' ? 'middle' : el.textAlign === 'right' ? 'end' : 'start';
      const x = anchor === 'middle' ? el.x + el.width / 2 : anchor === 'end' ? el.x + el.width : el.x;
      const lines = String(el.text ?? '').split('\n');
      const spans = lines
        .map((line, i) => `<tspan x="${x}" y="${el.y + size + i * lineHeight}">${escapeXml(line) || ' '}</tspan>`)
        .join('');
      const family = FONT_FAMILIES[el.fontFamily] ?? FONT_FAMILIES[2];
      return rotate(el, `<text font-family="${escapeXml(family)}" font-size="${size}" fill="${escapeXml(el.strokeColor ?? '#000')}" text-anchor="${anchor}" xml:space="preserve"${opacity(el)}>${spans}</text>`);
    }
    default:
      return null;
  }
}

function rotatePoint([px, py], [cx, cy], angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [cx + (px - cx) * cos - (py - cy) * sin, cy + (px - cx) * sin + (py - cy) * cos];
}

/** Limites (x, y, largura, altura) do desenho, considerando pontos de linhas e setas e a rotação. */
export function getBounds(elements) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const element of elements) {
    const el = normalizeElement(element);
    const center = [el.x + el.width / 2, el.y + el.height / 2];
    const pts = (
      el.points
        ? el.points.map(([px, py]) => [el.x + px, el.y + py])
        : [[el.x, el.y], [el.x + el.width, el.y], [el.x, el.y + el.height], [el.x + el.width, el.y + el.height]]
    ).map((p) => (el.angle ? rotatePoint(p, center, el.angle) : p));
    for (const [px, py] of pts) {
      minX = Math.min(minX, px); minY = Math.min(minY, py);
      maxX = Math.max(maxX, px); maxY = Math.max(maxY, py);
    }
  }
  if (minX === Infinity) return { x: 0, y: 0, width: 0, height: 0 };
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

/**
 * Converte um documento .excalidraw (objeto já lido) em SVG.
 * @returns {{ svg: string, warnings: string[] }}
 */
export function excalidrawToSvg(doc) {
  if (!doc || doc.type !== 'excalidraw' || !Array.isArray(doc.elements)) {
    throw new Error('Arquivo inválido: esperado um documento do tipo "excalidraw" com a lista "elements".');
  }
  const elements = doc.elements.filter((el) => !el.isDeleted);
  const warnings = [];
  const parts = [];
  for (const el of elements) {
    if (!SUPPORTED.has(el.type)) {
      warnings.push(`Elemento "${el.id}" do tipo "${el.type}" não é suportado e foi ignorado.`);
      continue;
    }
    parts.push(elementToSvg(el));
  }
  const b = getBounds(elements.filter((el) => SUPPORTED.has(el.type)));
  const width = Math.ceil(b.width + PADDING * 2);
  const height = Math.ceil(b.height + PADDING * 2);
  const background = escapeXml(doc.appState?.viewBackgroundColor ?? '#ffffff');
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${b.x - PADDING} ${b.y - PADDING} ${width} ${height}">`,
    `<rect x="${b.x - PADDING}" y="${b.y - PADDING}" width="${width}" height="${height}" fill="${background}"/>`,
    ...parts,
    '</svg>',
  ].join('\n');
  return { svg, warnings };
}
