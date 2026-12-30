import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import * as entryServer from '../src/entry-server.jsx';
import { isValidProfessional } from '../src/lib/servicos/professionals.js';
import { assertBundleExports, pagesToRender, prerender } from './prerender.mjs';

const { routes } = entryServer;
const template = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

const renameParam = (list, from, to) =>
  list.map((route) =>
    route.dynamic && route.path.endsWith(`/${from}`) ? { ...route, path: route.path.replace(from, to) } : route,
  );

describe('D1: rota dinâmica sumida', () => {
  it.each([
    [':pet', 'pet', { pets: [{ slug: 'rex' }] }],
    [':categoria', 'categoria', { categories: [{ slug: 'pedreiro' }] }],
    [':id', 'profissional', { professionals: [{ slug: '1' }] }],
  ])('parâmetro %s renomeado quebra o build com mensagem clara', (param, label, { pets = [], categories = [], professionals = [] }) => {
    const renamed = renameParam(routes, param, ':outro');
    // Controle: com a rota original, os mesmos itens geram páginas (a falha vem só da renomeação).
    expect(() => pagesToRender(routes, pets, categories, professionals)).not.toThrow();
    expect(() => pagesToRender(renamed, pets, categories, professionals)).toThrow(
      new RegExp(`"/${param}".*${label}\\(s\\)`),
    );
  });

  it('sem itens, a rota ausente não é erro', () => {
    expect(() => pagesToRender(renameParam(routes, ':id', ':outro'), [], [], [])).not.toThrow();
  });
});

describe('D2: id aceito no runtime é aceito no build e vice-versa', () => {
  const base = { nome: 'Zé', categorias: ['Pedreiro'], telefones: ['(48) 9 9999-1234'] };
  const candidates = ['1', 'abc', 'a-b', 'A1', 'a_1', '-a', 'a-', 'a--b', '../1', 'a/b', 'x'.repeat(37), ''];

  it.each(candidates)('id %j: validador e prerender concordam', (id) => {
    const runtime = isValidProfessional({ ...base, id });
    let build = true;
    try {
      pagesToRender(routes, [], [], [{ slug: id }]);
    } catch {
      build = false;
    }
    expect(build).toBe(runtime);
  });

  it('o conjunto testado tem aceitos e rejeitados (a comparação não é vazia)', () => {
    const accepted = candidates.filter((id) => isValidProfessional({ ...base, id }));
    expect(accepted).toEqual(['1', 'abc', 'a-b']);
  });
});

describe('D3: erros dizem a rota e o bundle é validado', () => {
  let workDir;
  let distDir;
  let ssrDir;

  beforeEach(() => {
    workDir = mkdtempSync(join(tmpdir(), 'prerender-honesto-'));
    distDir = join(workDir, 'dist');
    ssrDir = join(workDir, 'dist-ssr');
    mkdirSync(distDir);
    mkdirSync(ssrDir);
    writeFileSync(join(distDir, 'index.html'), template);
  });

  afterEach(() => rmSync(workDir, { recursive: true, force: true }));

  it('erro de renderização cita a rota', async () => {
    const render = (url) => {
      if (url === '/calendario') throw new Error('boom');
      return `<h1>${url}</h1>`;
    };
    const loadBundle = async () => ({ ...entryServer, render });
    await expect(prerender({ distDir, ssrDir, loadBundle })).rejects.toThrow(
      /Falha ao renderizar a rota "\/calendario": boom/,
    );
  });

  it('erro de renderização do 404 cita a rota usada', async () => {
    const render = (url) => {
      if (url === '/404') throw new Error('sem 404');
      return `<h1>${url}</h1>`;
    };
    const loadBundle = async () => ({ ...entryServer, render });
    await expect(prerender({ distDir, ssrDir, loadBundle })).rejects.toThrow(/rota "\/404": sem 404/);
  });

  it('exportação faltando no bundle lista o nome', async () => {
    const { getPetsComTitulo: _omitido, ...semGetPetsComTitulo } = entryServer;
    const loadBundle = async () => semGetPetsComTitulo;
    await expect(prerender({ distDir, ssrDir, loadBundle })).rejects.toThrow(/não exporta: getPetsComTitulo/);
  });

  it('bundle vazio lista tudo o que falta; bundle completo passa', () => {
    expect(() => assertBundleExports({})).toThrow(/render, routes, notFoundRoute/);
    expect(() => assertBundleExports(undefined)).toThrow(/não exporta/);
    expect(() => assertBundleExports(entryServer)).not.toThrow();
  });
});
