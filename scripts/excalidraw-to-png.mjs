#!/usr/bin/env node
// Exporta um ou mais arquivos .excalidraw para PNG ao lado do original (um PNG existente é sobrescrito).
// Uso: npm run excalidraw:png -- docs/excalidraw/AB-001.excalidraw [outros.excalidraw...]
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { excalidrawToSvg } from './excalidraw-to-svg.mjs';

const SCALE = 2; // PNG nítido em telas de alta densidade

function readDocument(inputPath) {
  let raw;
  try {
    raw = readFileSync(inputPath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('arquivo não encontrado.');
    throw error;
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('o conteúdo não é um JSON válido.');
  }
}

/** Gera `<nome>.png` ao lado de `<nome>.excalidraw`. */
export function exportPng(inputPath) {
  if (!inputPath.endsWith('.excalidraw')) {
    throw new Error('o arquivo precisa terminar em .excalidraw.');
  }
  const { svg, warnings } = excalidrawToSvg(readDocument(inputPath));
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

function main(inputs) {
  if (inputs.length === 0) {
    console.error('Uso: npm run excalidraw:png -- <arquivo.excalidraw> [...]');
    return 1;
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
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}
