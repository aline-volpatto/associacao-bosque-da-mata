// Converte um documento .excalidraw em SVG (funções puras, sem dependências).
// Suporta: rectangle, ellipse, diamond, line, arrow e text. Outros tipos geram aviso.

const PADDING = 32;
const FONT_FAMILIES = {
  1: "'Virgil', 'Comic Sans MS', cursive",
  2: "Helvetica, Arial, sans-serif",
  3: "'Cascadia Code', Menlo, monospace",
};
const SUPPORTED = new Set(['rectangle', 'ellipse', 'diamond', 'line', 'arrow', 'text']);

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

const opacity = (el) => (el.opacity != null && el.opacity < 100 ? ` opacity="${el.opacity / 100}"` : '');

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
  return `<polyline points="${a.join(',')} ${x2},${y2} ${b.join(',')}" fill="none" ${strokeAttrs(el)} stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** Converte um elemento em SVG; devolve null para tipos não suportados. */
export function elementToSvg(el) {
  const common = `${strokeAttrs(el)}${opacity(el)}`;
  switch (el.type) {
    case 'rectangle': {
      const r = el.roundness ? Math.min(el.width, el.height) * 0.1 : 0;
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
      const pts = (el.points ?? [[0, 0]]).map(([px, py]) => [el.x + px, el.y + py]);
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
      const size = el.fontSize ?? 20;
      const lineHeight = size * (el.lineHeight ?? 1.25);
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

/** Limites (x, y, largura, altura) do desenho, considerando pontos de linhas e setas. */
export function getBounds(elements) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const el of elements) {
    const pts = el.points
      ? el.points.map(([px, py]) => [el.x + px, el.y + py])
      : [[el.x, el.y], [el.x + el.width, el.y + el.height]];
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
