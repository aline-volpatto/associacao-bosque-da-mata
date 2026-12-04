# Associação de Moradores — Bosque da Mata

[![CI](https://github.com/aline-volpatto/associacao-bosque-da-mata/actions/workflows/ci.yml/badge.svg)](https://github.com/aline-volpatto/associacao-bosque-da-mata/actions/workflows/ci.yml)

Plataforma da Associação de Moradores do Parque Residencial Bosque da Mata (Tijucas/SC), evolução do catálogo [Serviços do Bosque](https://servicosbosquedamata.netlify.app). Projeto construído por agentes de IA, com planejamento, issues e PRs revisados pela responsável.

> Em desenvolvimento — Entrega 1. Planejamento em [`docs/PLANEJAMENTO.md`](docs/PLANEJAMENTO.md).

## Como rodar

Requisitos: Node 22 ou superior (versão do CI em `.nvmrc`).

```bash
npm ci          # instala as dependências do package-lock.json
npm run dev     # servidor local em http://localhost:5173
```

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm test` | Testes (Vitest + Testing Library) |
| `npm run test:watch` | Testes em modo observação |
| `npm run test:coverage` | Testes com cobertura |
| `npm run lint` | ESLint |
| `npm run check` | Lint, testes e build em sequência |
| `npm run excalidraw:png -- <arquivo>` | Exporta um `.excalidraw` para PNG |

## Stack

React, Vite, React Router, zod (validação de formulários), Vitest, Testing Library, axe-core (acessibilidade) e ESLint.

O site não é indexado por buscadores (`noindex, nofollow`).

## Acessibilidade

A meta é WCAG 2.2 AA. Nos testes, `expectNoA11yViolations(container)` (`src/test/a11y.js`) roda o axe-core com as regras WCAG 2.0, 2.1 e 2.2 níveis A e AA e falha listando cada violação (regra, impacto, ajuda e elementos). O contraste de cores depende de layout real, que o jsdom não calcula: essa regra fica desligada nos testes e é verificada manualmente nos temas claro e escuro. Um teste só pode desligar outra regra informando o motivo (`{ rules: { 'id-da-regra': { enabled: false, reason: '...' } } }`), e os resultados "incomplete" do axe (casos que ele não consegue decidir) são ignorados.

## Imagens Excalidraw

Cada PR traz uma imagem do resultado em `docs/excalidraw/AB-XXX.excalidraw` e o PNG correspondente, gerado por um script próprio do projeto (`scripts/excalidraw-to-png.mjs`):

```bash
npm run excalidraw:png -- docs/excalidraw/AB-001.excalidraw
```

O script converte retângulos, elipses, losangos, linhas, setas e textos em SVG e exporta o PNG com `@resvg/resvg-js`, sem navegador. Elementos não suportados (desenho à mão livre, imagens) geram aviso.

## Licença

[MIT](LICENSE)
