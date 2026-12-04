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

## Stack

React, Vite, React Router, zod (validação de formulários), Vitest, Testing Library, axe-core (acessibilidade) e ESLint.

O site não é indexado por buscadores (`noindex, nofollow`).

## Licença

[MIT](LICENSE)
