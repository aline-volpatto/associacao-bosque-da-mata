#!/usr/bin/env node
// Exporta um ou mais arquivos .excalidraw para PNG ao lado do original.
// Uso: npm run excalidraw:png -- docs/excalidraw/AB-001.excalidraw [outros.excalidraw...]
import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { excalidrawToSvg } from './excalidraw-to-svg.mjs';

const SCALE = 2; // PNG nítido em telas de alta densidade

export function exportPng(inputPath) {
  if (!inputPath.endsWith('.excalidraw')) {
    throw new Error(`"${inputPath}" não termina em .excalidraw.`);
  }
  const doc = JSON.parse(readFileSync(inputPath, 'utf8'));
  const { svg, warnings } = excalidrawToSvg(doc);
  const png = new Resvg(svg, {
    fitTo: { mode: 'zoom', value: SCALE },
    font: { loadSystemFonts: true, defaultFontFamily: 'Helvetica' },
  })
    .render()
    .asPng();
  const outputPath = inputPath.replace(/\.excalidraw$/, '.png');
  writeFileSync(outputPath, png);
  return { outputPath, warnings };
}

const inputs = process.argv.slice(2);
if (inputs.length === 0) {
  console.error('Uso: npm run excalidraw:png -- <arquivo.excalidraw> [...]');
  process.exit(1);
}
let failed = false;
for (const input of inputs) {
  try {
    const { outputPath, warnings } = exportPng(input);
    warnings.forEach((w) => console.warn(`aviso: ${w}`));
    console.log(`${input} → ${outputPath}`);
  } catch (error) {
    failed = true;
    console.error(`erro: ${input}: ${error.message}`);
  }
}
process.exit(failed ? 1 : 0);
