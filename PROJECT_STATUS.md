# Status do projeto

Atualizado em 04/12/2026 (consolidado pelo Tech Lead uma vez por onda).

## Entrega atual
**Entrega 1** — prazo: 04/12/2026 (ondas 4 e 5 podem ficar para o dia seguinte). Backlog: 36 issues ([#1](https://github.com/aline-volpatto/associacao-bosque-da-mata/issues/1)–[#36](https://github.com/aline-volpatto/associacao-bosque-da-mata/issues/36)), AB-N = #N.

## Autorizações recebidas (04/12/2026)
- Diagnóstico, arquitetura e backlog da Entrega 1 (`docs/PLANEJAMENTO.md`, decisões D1–D18).
- Dependências da AB-001: as do `servicos-do-bairro` (mesmas versões) + `zod` ^4.6.7 + `axe-core` ^4.14.1 (dev).
- Dependência da AB-003: `@resvg/resvg-js` ^2.6.2 (dev).
- Pesquisa externa: telefones úteis de Tijucas/SC e feriados 2026–2027 (fontes oficiais, aprovação a cada uso).
- `.claude/settings.json`: `registry.npmjs.org` liberado; `GH_CONFIG_DIR` próprio; exclusões do Velocikart removidas.

## Issues e PRs
| Onda | Issue | Estado | Branch | PR | Commits |
|---|---|---|---|---|---|
| 0 | AB-001 (#1) | Em andamento (revisões de QA e Security) | `feature/AB-001-base-do-projeto` | — | — |
| 1–5 | AB-002 a AB-036 | Aguardando dependências | — | — | — |

## Validação local (AB-001)
- `npm install`: 220 pacotes, 0 vulnerabilidades.
- `npm run lint`: sem erros. `npm test`: 3 testes passando. `npm run build`: passa.

## Bloqueios
- Resolvidos em 04/12/2026: escrita em `.git` (reinício da sessão) e `denyRead` amplo (padrões específicos de segredo).
- Pendente: `CLAUDE.md` na `main` sem as decisões D3–D18 (aguardando decisão da responsável).

## Riscos
Ver `docs/PLANEJAMENTO.md`, seção 4. Principal: prazo de hoje.
