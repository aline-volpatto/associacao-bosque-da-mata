# Planejamento — Entrega 1

> Diagnóstico inicial da "Regra de início" do `CLAUDE.md`.
> Situação: **diagnóstico e backlog aprovados pela responsável em 04/12/2026**, com as decisões da seção 0 (refletidas no `CLAUDE.md`). Aguardando: ajuste do `.claude/settings.json` e criação do repositório pela responsável.

## 0. Decisões da responsável (04/12/2026, 2ª rodada)

| # | Decisão |
|---|---|
| D1 | **React** na Entrega 1, com boas práticas e código limpo. Python (FastAPI) só na Entrega 2. |
| D2 | Diagnóstico, arquitetura e backlog aprovados (backlog revisado na seção 6 por causa destas decisões). |
| D3 | **A Entrega 1 deve ficar pronta hoje (04/12/2026).** |
| D4 | Calendário limitado a 2026–2027, abrindo no ano mais próximo quando a data estiver fora do intervalo. |
| D5 | **Nenhum evento fictício**, nem no calendário nem em Eventos. **Eventos é o espelho do calendário**: todo evento listado em Eventos vira link no calendário (e vice-versa). Hoje o único evento é o Natal do Bosque. |
| D6 | **Login** (Tela 2): e-mail e senha. **Cadastro de moradores**: nome, telefone, CPF e comprovante de residência (foto ou PDF). **Todos os campos de todos os formulários validados com `zod`.** |
| D7 | Anexos de fotos: JPEG, PNG ou WebP; até 5 MB cada; no máximo 3. |
| D8 | A responsável cria o repositório no GitHub e faz o primeiro push na `main`; o agente avisa quando. |
| D9 | **Este projeto não tem relação com o Velocikart**, só herda o modo de trabalho. Nada é copiado de lá (nem o script Excalidraw). |
| D10 | Formulários com o mínimo de campos. **Pet perdido tem uma página própria com as fotos do pet**, visível a todos, com o botão **"Achei esse pet"**, que aciona um aviso na plataforma. |
| D11 | Autorizada uma dependência de teste automático de acessibilidade (ficha na seção 7). |

### 3ª rodada (04/12/2026)

| # | Decisão |
|---|---|
| D12 | Cadastro de moradores: nome, e-mail, telefone, CPF, senha, comprovante de residência e "quero ser voluntário". |
| D13 | **Fotos**: apenas um link inativo com o nome do evento (Natal do Bosque) e uma breve explicação de que as fotos estarão disponíveis após o evento. Sem álbuns, sem busca e sem página de álbum nesta entrega. |
| D14 | Pets e parceiros de exemplo (fictícios, com selo) permitidos. |
| D15 | Se não couber hoje, as ondas 4 e 5 ficam para o dia seguinte. |
| D16 | O agente escreve o próprio script de exportação Excalidraw → PNG. |
| D17 | Portfólio do rodapé: `https://portfolio-aline-volpatto.netlify.app/`. |
| D18 | Licença MIT. `CLAUDE.md` atualizado com as decisões. |

## 1. Leitura do escopo e da referência visual

### 1.1 `docs/escopo/escopo-plataforma.excalidraw`

O desenho tem 62 elementos (retângulos, linhas e textos) e nenhuma imagem incorporada. Ele mostra quatro quadros e um bloco de texto:

| Quadro | O que mostra |
|---|---|
| Tela 1 (Início) | Ícone hambúrguer no alto à esquerda, com o menu aberto como **painel lateral**; título "Associação Moradores Bosque da Mata"; "Breve apresentação do bosque da mata" com *lorem ipsum*; "Area do morador" no canto superior direito. Menu: Quem somos · Calendário · Código de conduta · grupos de whatsapp\* · Ocorrências\* · Telefones úteis · Eventos\* · Fotos · Parceiros · Espaço Pet\* · Faça parte\* · Serviços do Bosque. |
| Tela 2 (Login) | Caixa central com "Email:", "Senha:" e "É morador e ainda não faz parte? cadastre-se". |
| Tela 3 (Área do morador) | Mesmo layout, menu sem asteriscos e sem "Serviços do Bosque". É da Entrega 2. |
| Ocorrências | Menu lateral, título "Ocorrências", relato, Assunto (lista obrigatória), Prioridade (baixa, média, alta, urgente), Endereço ("Rua ...."), Referência ("perto do..."), Anexar fotos com botões "buscar" e "ok", botão ENVIAR. |

O texto "Sistema" diz "Tecnologias usadas: Python" na Primeira entrega; a responsável decidiu React (D1).

### 1.2 `brand/referencia/`

| Arquivo | Conteúdo | Uso |
|---|---|---|
| `BrandLogo.jsx` | `TreeMark` (SVG com gradiente e `useId`) e `BrandLogo` ("Parque Residencial" + "Bosque da Mata" em texto real, Cinzel). | Copiar sem alterar. |
| `favicon.svg` | Árvore com cantos arredondados e linhas brancas. | Copiar para `public/`. |
| `styles.css` | Tokens claro/escuro (`--color-*`, `--radius`, `--shadow`, fontes), skip link, topbar, botão de tema, hero/brand, busca, listas, telefones, rodapé, `prefers-reduced-motion`. Alvos de toque de 44 px. | Reutilizar os mesmos valores. |
| `theme-init.js` | Script externo (a CSP bloqueia inline): `localStorage['tema']` (`claro`/`escuro`) ou `prefers-color-scheme`, aplicado em `data-theme`. | Copiar para `public/`, carregado no `<head>`. |

Base técnica confirmada no `package.json` do `servicos-do-bairro` (lido em 04/12/2026): a pré-renderização usa o build SSR do próprio Vite (`vite build --ssr src/entry-server.jsx` + `node scripts/prerender.mjs`), **sem dependência extra**; licença MIT.

## 2. Inventário do repositório

| Item | Situação |
|---|---|
| `CLAUDE.md`, `.gitignore`, `brand/referencia/` (4 arquivos), `docs/escopo/` | Existem. |
| `.claude/settings.json` | Existe; veio do Velocikart e tem resquícios dele (seção 7.2). |
| `docs/PLANEJAMENTO.md` | Este arquivo. |
| Git | **Não é um repositório Git ainda** (D8). |
| Código, `package.json`, testes, CI, `netlify.toml`, `README.md`, `PROJECT_STATUS.md`, `docs/status/`, `docs/excalidraw/` | Não existem. |

## 3. Requisitos

### 3.1 Confirmados

- SPA em React (Vite, React Router) com páginas pré-renderizadas, publicada pela responsável no Netlify, **fora dos buscadores** (`meta robots` em todas as páginas + `X-Robots-Tag`; `robots.txt` sem bloqueio).
- Cabeçalho com o logo + "Associação de Moradores", menu hambúrguer e link "Área do morador". Rodapé com crédito, ícones GitHub e portfólio e "Contato da associação em breve".
- Tema claro/escuro completo, preferência do sistema, escolha persistida, sem flash.
- Os 12 itens do menu são públicos nesta entrega; "Serviços do Bosque" é link externo.
- **Natal do Bosque — 13/12/2026, 10h, lagoa do Bosque**: cada família leva uma bebida (água, suco ou refrigerante) e 1 kg de alimento não perecível para doação. É o único evento (D5).
- Formulários validados com `zod`, mensagens acessíveis e aviso de exemplo; **nenhum dado sai do navegador** (sem requisições, upload ou armazenamento).
- Dados de exemplo (parceiros, pets) com selo "exemplo", sem nomes, rostos, telefones ou endereços reais. **Eventos nunca são de exemplo** (D5).
- Telefones e feriados com fonte oficial registrada em `docs/fontes/`.
- CI (lint, testes, build) em cada PR, sem segredos. WCAG 2.2 AA como meta.

### 3.2 Hipóteses (assumidas até a responsável dizer o contrário)

| # | Hipótese |
|---|---|
| H1 | O menu abre um **painel lateral** em todos os tamanhos de tela, com foco preso enquanto aberto, Esc para fechar e retorno do foco ao botão. |
| H2 | Rotas: `/`, `/area-do-morador`, `/cadastro`, `/quem-somos`, `/calendario`, `/codigo-de-conduta`, `/grupos-de-whatsapp`, `/ocorrencias`, `/telefones-uteis`, `/eventos`, `/fotos`, `/parceiros`, `/espaco-pet`, `/espaco-pet/:pet`, `/espaco-pet/registrar`, `/faca-parte` e 404. Cada evento tem âncora `/eventos#<slug>`. |
| H3 | Calendário: ano escolhido na URL (`/calendario?ano=2027`). **Uma única fonte de eventos** (`getEventos()`) alimenta Eventos e Calendário; um teste garante que todo evento de Eventos é link no calendário (D5). Feriados aparecem marcados com legenda, sem link e fora de Eventos. |
| H4 | Envio de formulário de exemplo: valida com `zod`, impede o envio e mostra em `aria-live`: "Este formulário é um exemplo e ainda vai entrar em funcionamento. Nenhum dado foi enviado." Nada vai para `localStorage`, cookies ou rede. |
| H5 | Arquivos (fotos e comprovante) são validados só por nome, tipo e tamanho, sem leitura do conteúdo (sem `FileReader`) e sem pré-visualização. Comprovante de residência: 1 arquivo, JPEG, PNG, WebP ou PDF, até 5 MB. |
| H6 | CPF validado pelos dígitos verificadores (função própria, sem biblioteca); telefone brasileiro com DDD (10 ou 11 dígitos); máscaras só na exibição. |
| H7 | **Espaço Pet** (D10): lista com abas "Perdidos" e "Para adoção", pets de exemplo com selo e **ilustrações SVG** (sem fotos reais). Página do pet com as "fotos" e, para perdidos, o botão "Achei esse pet". Na E1 o botão abre um aviso acessível: "Exemplo: na versão final, isto avisará o tutor pela plataforma. Nenhum aviso foi enviado." O aviso real (notificação ao tutor e ao administrador) é da Entrega 2, com backend. |
| H8 | Formulário "Registrar pet" (mínimo): situação (perdido / para adoção), espécie, descrição, local onde foi visto (só para perdido; texto livre, sem endereço exato) e até 3 fotos. Sem nome ou contato do tutor: na E2 o contato vem da conta do morador logado. |
| H9 | Formulário "Faça parte" (mínimo): áreas de interesse (lista de seleção múltipla) e disponibilidade (dias/turnos). Sem dados de identificação, que virão do cadastro na E2. |
| H10 | Links de WhatsApp sem `href` em formato `chat.whatsapp.com`; texto "link disponível em breve"; teste que falha se esse domínio aparecer no código. |
| H11 | Textos do Início e de Quem somos redigidos pelo agente, com selo "texto provisório", aprovados na revisão do PR. |
| H12 | Ícones em SVG inline, sem biblioteca. CSS por componente + `styles/base.css` com os tokens, para PRs paralelos não editarem o mesmo arquivo. |
| H13 | Ocorrências mostra o aviso fixo "Em emergência, ligue 190 (Polícia), 192 (SAMU) ou 193 (Bombeiros)", com link para Telefones úteis. |

## 4. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| **Prazo de hoje (D3)** com 36 PRs, cada um com testes, revisões de QA e Security, imagem Excalidraw e merge manual | **Alto** | Publicação possível desde a onda 2 (Netlify e pré-renderização adiantados); caminho crítico primeiro; issues de uma onda em paralelo; PRs abertos assim que prontos. Se não couber, ondas 4 e 5 ficam para o dia seguinte (D15). |
| **Formulário de cadastro pede CPF e comprovante de residência**, e o morador pode digitar dados reais num formulário que não funciona | Alto (LGPD) | Aviso de exemplo antes dos campos; nada lido, enviado ou guardado; `autocomplete="off"` em CPF; teste garantindo zero chamadas de rede e de armazenamento. Para a E2: base legal, aviso de privacidade, acesso só do administrador, exclusão do comprovante após a aprovação do cadastro. |
| **Ocorrência urgente registrada num formulário que ninguém recebe** | Alto | Aviso de exemplo no topo e junto ao botão; mensagem pós-envio; aviso de emergência (H13). |
| **"Achei esse pet" sem aviso real**: quem achou pode achar que o tutor foi avisado | Médio | Mensagem explícita de que nada foi enviado (H7); pets só de exemplo na E1. |
| **Login de exemplo e senha real** | Médio | Aviso "não use uma senha real; esta tela ainda não funciona"; nada enviado. |
| **Links falsos de WhatsApp** | Médio | H10 com teste automatizado. |
| **Telefones desatualizados** | Alto | Só fontes oficiais, com data de verificação; números sem fonte ficam de fora; revisão da responsável no PR. |
| **Feriado municipal de Tijucas sem lei acessível** | Baixo | Registrar lei/decreto; sem fonte oficial, não publicar e listar como pendência. |
| **Indexação acidental** | Baixo | `meta robots` no `index.html` desde a AB-001, `X-Robots-Tag` desde a AB-008 e teste em todas as páginas pré-renderizadas. |
| **Custos de nuvem** | Nenhum na E1 | Netlify gratuito, sem funções nem formulários do Netlify. |
| **Dependências** | Médio | Mesmas versões do `servicos-do-bairro`, `package-lock.json` versionado, `npm ci` no CI, `npm audit` na AB-001. |

## 5. Arquitetura (Entrega 1)

```
├─ index.html                 meta robots noindex, theme-init.js, sem script inline
├─ netlify.toml               build, headers (X-Robots-Tag, CSP, segurança), fallback
├─ public/                    favicon.svg, theme-init.js, robots.txt (sem bloqueio)
├─ scripts/
│  ├─ prerender.mjs           um HTML por rota (mesma técnica do servicos-do-bairro)
│  └─ excalidraw-to-png.mjs   script próprio deste projeto (AB-003)
├─ src/
│  ├─ main.jsx, entry-server.jsx, App.jsx
│  ├─ routes.js               lista única de rotas (app, menu e pré-renderização)
│  ├─ styles/base.css         tokens da referência + estilos globais
│  ├─ components/             BrandLogo, Header, MenuDrawer, Footer, ThemeToggle,
│  │                          ExampleBadge, ExampleFormNotice, FormField, FileField, ErrorSummary
│  ├─ pages/                  uma pasta por página (componente + css + teste)
│  ├─ data/                   conteúdo estático (eventos, feriados, telefones, parceiros, pets, assuntos)
│  ├─ services/               único acesso a dados: getEventos(), getFeriados(ano), getTelefones(),
│  │                          getPets(), getParceiros()… e submit*() que resolvem {status:'indisponivel'}
│  └─ lib/validation/         esquemas zod (ocorrência, login, cadastro, pet, faça parte),
│                             validadores de CPF, telefone e arquivos, hook useZodForm
└─ src/test/                  setup do Vitest e helper de acessibilidade com axe
```

- **Componentes não importam `src/data`**: tudo passa por `src/services`, assíncrono. Na E2 só os serviços mudam (chamadas à API FastAPI).
- **Esquemas `zod` isolados em `lib/validation`**, testados sem interface, reaproveitáveis como contrato com a API da E2 (o backend validará do mesmo jeito com Pydantic).
- **Formulários acessíveis**: erro por campo (`aria-invalid`, `aria-describedby`), resumo de erros focado no envio, mensagens em português.
- **Datas** por `getToday()` injetável, para testes estáveis.
- **Fotos (D13)**: só o link inativo (`aria-disabled`, sem `href`) com o nome do evento e a explicação; quando houver fotos, a busca e o álbum entram numa entrega futura.
- **Netlify e pré-renderização adiantados** (ondas 1 e 2): o site fica publicável a qualquer momento, e cada página nova entra na pré-renderização automaticamente via `routes.js`.
- **Segurança de borda** no `netlify.toml`: `X-Robots-Tag`, CSP sem scripts inline, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'`.
- Sem backend, sem variáveis de ambiente, sem segredos.

## 6. Issues (somente Entrega 1) — backlog revisado

Cada issue = um objetivo, um PR, até cinco commits, branch `feature/AB-XXX-...` a partir da `main`, `docs/status/AB-XXX.md` e imagem `docs/excalidraw/AB-XXX.{excalidraw,png}` no último commit. Uma issue só começa depois do merge das dependências.

### Onda 0 — Fundação

| ID | Título | Escopo resumido | Depende de |
|---|---|---|---|
| AB-001 | Base do projeto | Vite + React + Router + Vitest + ESLint + `zod` + `axe-core`; scripts `dev`, `build`, `preview`, `test`, `lint`, `check`; `index.html` com `meta robots`; `App` mínimo com teste; `.nvmrc`; README inicial; licença MIT (D18). | Repositório criado (D8), `settings.json` ajustado, fichas de dependências aprovadas |

### Onda 1 — Infraestrutura (paralelas)

| ID | Título | Escopo resumido | Depende de |
|---|---|---|---|
| AB-002 | CI no GitHub Actions | `npm ci`, lint, testes e build em cada PR, sem segredos. | AB-001 |
| AB-003 | Exportação Excalidraw → PNG | Script próprio (D16): `.excalidraw` → SVG → PNG com `@resvg/resvg-js`; `npm run excalidraw:png`. | AB-001 |
| AB-004 | Identidade visual e tema | Tokens, `@fontsource`, `theme-init.js`, favicon, `ThemeToggle` com persistência e testes. | AB-001 |
| AB-005 | Rotas e layout base | `routes.js`, layout com `<main>`, skip link, título por página, foco ao navegar, páginas provisórias e 404. | AB-001 |
| AB-006 | Serviços e dados | `src/services` + `src/data` com o Natal do Bosque, `getToday()`, serviço "indisponível"; testes. Sem interface. | AB-001 |
| AB-007 | Testes automáticos de acessibilidade | Helper `expectNoA11yViolations()` com `axe-core` no setup do Vitest, aplicado ao `App`. | AB-001 |
| AB-008 | `netlify.toml` e checklist de publicação | Build, headers, fallback, `robots.txt` sem bloqueio, `docs/PUBLICACAO.md`. | AB-001 |

### Onda 2 — Estrutura comum, validação, pesquisa e pré-renderização (paralelas)

| ID | Título | Escopo resumido | Depende de |
|---|---|---|---|
| AB-009 | Pré-renderização | `entry-server.jsx` + `scripts/prerender.mjs` a partir de `routes.js`; teste de `meta robots` e `<title>` em todos os HTML. | AB-005 |
| AB-010 | Cabeçalho | `BrandLogo` + "Associação de Moradores", link "Área do morador", lugar do botão de menu e do tema. | AB-004, AB-005 |
| AB-011 | Menu hambúrguer | Painel lateral acessível (H1), 12 itens, "Serviços do Bosque" externo com aviso de nova aba. | AB-004, AB-005 |
| AB-012 | Rodapé | Crédito, ícones GitHub e portfólio (D17), "Contato da associação em breve". | AB-004, AB-005 |
| AB-013 | Selo e aviso de exemplo | `ExampleBadge` (texto, não só cor) e `ExampleFormNotice` (aviso + mensagem pós-envio). | AB-004 |
| AB-014 | Validação com zod | Esquemas, CPF (H6), telefone, e-mail, arquivos (D7, H5), hook `useZodForm`; testes unitários. | AB-001 |
| AB-015 | Campos de formulário acessíveis | `FormField`, `FileField`, `ErrorSummary` (recebem mensagens, não dependem do zod). | AB-004, AB-007 |
| AB-016 | Pesquisa: feriados 2026–2027 | `docs/fontes/feriados.md` + `src/data/feriados.js` (nacionais, SC, Tijucas). | AB-006 |
| AB-017 | Pesquisa: telefones úteis de Tijucas | `docs/fontes/telefones.md` + `src/data/telefones.js`. | AB-006 |
| AB-018 | Calendário: grade anual | Ano com 12 meses, hoje destacado, navegação 2026↔2027 (D4); tabela semântica acessível. | AB-004, AB-005, AB-006 |
| AB-019 | Página Início | Título + apresentação provisória sem fatos inventados (H11). | AB-004, AB-005 |
| AB-020 | Página Quem somos | Iniciativa sem fins lucrativos da Associação (H11). | AB-004, AB-005 |
| AB-021 | Página Código de conduta | "Em breve". | AB-004, AB-005 |

### Onda 3 — Páginas com formulários e dados (paralelas)

| ID | Título | Escopo resumido | Depende de |
|---|---|---|---|
| AB-022 | Grupos de WhatsApp | Dois grupos com placeholder (H10). | AB-013 |
| AB-023 | Login (Tela 2) | E-mail e senha com zod, link "cadastre-se", nada enviado. | AB-013, AB-014, AB-015 |
| AB-024 | Cadastro de moradores | Nome, e-mail, telefone, CPF, senha, comprovante e "quero ser voluntário" (D12) com zod; aviso LGPD; nada enviado. | AB-013, AB-014, AB-015 |
| AB-025 | Ocorrências: formulário | Assunto (5 opções), Prioridade, Endereço, Referência, relato, ENVIAR; aviso de emergência (H13). | AB-013, AB-014, AB-015 |
| AB-026 | Espaço Pet: lista | Abas Perdidos / Para adoção com pets de exemplo e ilustrações SVG (H7). | AB-006, AB-013 |
| AB-027 | Faça parte | Texto + formulário mínimo (H9) com zod. | AB-013, AB-014, AB-015 |
| AB-028 | Parceiros | Parceiros de exemplo com selo. | AB-006, AB-013 |
| AB-029 | Telefones úteis | Lista com fonte e data de verificação, links `tel:`. | AB-017 |
| AB-030 | Eventos | Natal do Bosque, âncora por evento, nota de que as fotos sairão após o evento (D5, D13). | AB-006 |
| AB-031 | Fotos | Link inativo "Natal do Bosque" + explicação de que as fotos estarão disponíveis após o evento (D13). | AB-006 |

### Onda 4 — Complementos

| ID | Título | Escopo resumido | Depende de |
|---|---|---|---|
| AB-032 | Ocorrências: anexar fotos | `FileField` com D7. | AB-025 |
| AB-033 | Espaço Pet: página do pet | Fotos (ilustrações), dados do exemplo, botão "Achei esse pet" com aviso (H7). | AB-026 |
| AB-034 | Espaço Pet: registrar pet | Formulário mínimo (H8) com zod e até 3 fotos. | AB-026, AB-014, AB-015 |
| AB-035 | Calendário: eventos e feriados | Feriados com legenda; eventos como links para `/eventos#slug`; teste do espelho Eventos ↔ Calendário (H3). | AB-018, AB-016, AB-030 |

### Onda 5 — Fechamento

| ID | Título | Escopo resumido | Depende de |
|---|---|---|---|
| AB-036 | README de portfólio e status final | README completo, `PROJECT_STATUS.md` consolidado, verificação final de `noindex`. | Todas |

Total: **36 issues em 6 ondas** (a página do álbum saiu por D13). Caminho crítico: AB-001 → AB-004/005 → AB-010/011 → AB-018 → AB-035.

## 7. Dependências e configuração

### 7.1 Dependências

As versões são as do `servicos-do-bairro`. Cada uma é instalada com `npm install` (pede confirmação) somente após o ajuste do sandbox; a AB-001 traz a ficha completa (mantenedor, documentação, riscos).

| Pacote | Versão | Tipo | Motivo |
|---|---|---|---|
| `react`, `react-dom` | ^19.3.1 | produção | Stack decidida. |
| `react-router-dom` | ^7.18.7 | produção | Rotas. |
| `@fontsource/marcellus`, `@fontsource/cinzel` | ^5.3.0 | produção | Fontes servidas pelo próprio site. |
| **`zod`** | major atual (confirmar com `npm view zod version`) | produção | Validação de todos os formulários (D6). Mantido por Colin McDonnell, sem dependências. |
| `vite` / `@vitejs/plugin-react` | ^8.4.0 / ^6.3.0 | dev | Build e SSR da pré-renderização. |
| `vitest` / `@vitest/coverage-v8` | ^5.1.2 | dev | Testes e cobertura. |
| `jsdom` | ^31.0.1 | dev | Ambiente de teste. |
| `@testing-library/react` / `jest-dom` / `user-event` | ^16.3.3 / ^8.0.0 / ^14.6.13 | dev | Testes de interface. |
| `eslint`, `@eslint/js`, `globals`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | ^10.16.0, ^10.0.1, ^17.14.0, ^7.1.1, ^0.5.8 | dev | Lint. |
| **`axe-core`** | major atual (confirmar com `npm view`) | dev | Acessibilidade automática (D11). Mantido pela Deque, sem dependências. Preferido ao `vitest-axe` (pacote pequeno de terceiro): um helper de 15 linhas faz o mesmo. |
| **`@resvg/resvg-js`** | major atual (confirmar com `npm view`) | dev | Script Excalidraw (D16): converte o SVG gerado em PNG, sem navegador headless. |

### 7.2 Mudanças no `.claude/settings.json` (feitas pela responsável; o arquivo é protegido contra escrita do agente)

Explicação detalhada na resposta do chat de 04/12/2026. Resumo:

1. Incluir `"registry.npmjs.org"` em `sandbox.network.allowedDomains`.
2. Trocar `GH_CONFIG_DIR` de `/private/tmp/claude-501/vk-gh` (Velocikart) por uma pasta própria deste projeto.
3. Remover `"npm run e2e"` e `"npm run diagram *"` de `sandbox.excludedCommands` (resquícios do Velocikart).

## 8. Próximos passos

1. Responsável: ajustar o `settings.json`, criar o repositório e fazer o primeiro push (instruções no chat).
2. Agente: criar as 36 issues no GitHub e enviar a lista com links; criar `PROJECT_STATUS.md` com as autorizações.
3. Agente: AB-001, com a ficha das dependências para aprovação.

## 9. Perguntas em aberto

Nenhuma. P1 a P8 respondidas na 3ª rodada (D12–D18).

---

# Planejamento — Entrega 2 (diagnóstico de 15/12/2026)

Registrado pela Regra de início, **sem consultar sites** (a Regra proíbe antes da aprovação). O que depende de documentação oficial está marcado "a confirmar" e vira trabalho das primeiras issues. O escopo aprovado é `docs/ENTREGA-2.md`; este texto só o adapta às decisões de 15/12/2026 e planeja a execução.

## 0. Decisões da responsável (15/12/2026)
1. Entrega 2 autorizada: Ondas 1 a 4.
2. **O endereço do site não muda** (continua `associacao-moradores-bosque.netlify.app`).
3. Os números de administradores dos grupos de WhatsApp ficam para a entrega da plataforma; até lá, "links disponíveis em breve".
4. Netlify sem créditos até 29/12/2026: tudo só na `staging`, sem promoção.

## 1. Consequência da decisão 2: a hospedagem (precisa da sua confirmação)

`ENTREGA-2.md` manda migrar o site para o **Firebase Hosting**, que serve em `*.web.app`. Sem trocar o endereço, o site **continua no Netlify**. Proposta (opção A, recomendada):

| | Como ficaria |
|---|---|
| Site | Fica no Netlify (endereço mantido). `netlify.toml`, `noindex` e redirecionamentos não mudam. |
| Firebase | Só como backend: Authentication, Firestore, Storage e App Check. Dois projetos: staging e produção. |
| Ambientes | As variáveis de configuração do Firebase mudam por contexto do Netlify: a branch `staging` e as prévias dos PRs usam o projeto de **staging**; a produção (`main`) usa o de **produção**. As chaves web do Firebase são públicas por desenho; a segurança está nas regras e no App Check. |
| Prévia por PR | A do Netlify (0 crédito), no lugar do *preview channel* do Hosting. |
| GitHub Actions | Não publica o site. Publica **regras e índices** do Firestore e do Storage: em staging ao mergear na `staging`; em produção só com a sua aprovação no Environment `production`. WIF, sem chave guardada. |
| Custo | Firebase dentro das cotas gratuitas. Netlify: 15 créditos por deploy de produção (300 no plano Free, ou 20 promoções por mês); a `staging` custa 0. Promoções agrupadas bastam. |

**O que se perde frente ao Firebase Hosting:** a produção do site publica assim que a promoção é mergeada, sem passar pelo Environment (o merge já é a sua aprovação). Para as regras não ficarem na frente do site, cada mudança de regra deve ser compatível com a versão anterior do site e vai a produção **antes** da promoção. Se o Netlify ficar sem créditos de novo, o site pausa (como agora até 29/12).

**Alternativas:** B) Firebase Hosting, aceitando o endereço `web.app` (você disse que não); C) domínio próprio no Firebase Hosting (exige registrar domínio e mexer em DNS, hoje fora do escopo). Se a opção A for aprovada, a AB-070 atualiza `ENTREGA-2.md` e o `CLAUDE.md`.

## 2. Inventário (o que a Entrega 1 deixa pronto)
- **Camada de dados isolada** em `src/services/` (eventos, feriados, telefones, parceiros, pets, reuniões e serviços), hoje lendo arquivos de `src/data/`: o ponto de troca para o Firestore.
- Formulários com `zod` (login, cadastro, Ocorrências, Espaço Pet, Faça parte), hoje sem envio. Pré-renderização de 234 páginas; tema claro/escuro; CI (lint, testes, build); `noindex`; `staging` e produção no Netlify.
- **Não existe:** autenticação, papéis, rotas protegidas, projeto Firebase, `.mcp.json`, emulador, política de privacidade nem regras de segurança.
- O `.claude/settings.json` só libera GitHub e `registry.npmjs.org`; é protegido contra escrita do agente.

## 3. Requisitos, lacunas e perguntas
**Confirmados:** tudo em `ENTREGA-2.md` (papéis, cadastro sem CPF, comprovante apagado após a decisão, QR com origem, limites de fotos, auditoria, LGPD, MCP só em staging).

**Conflitos com a Entrega 1 a resolver:**
- O cadastro de exemplo pede **CPF** e aceita **PDF** de até 5 MB; a Entrega 2 não tem CPF e aceita **uma foto** reduzida no navegador. O cadastro real (AB-082) troca isso; a validação do CPF sai.
- `CLAUDE.md` diz "sem segredos no CI"; o WIF não guarda chave, mas usa variáveis de configuração. A AB-070 corrige o texto.
- Os itens com * (Grupos de WhatsApp, Ocorrências, Eventos, Espaço Pet, Faça parte) passam para a área do morador; o menu público perde esses cinco itens.

**Respostas da responsável (15 e 16/12/2026) e o que mudou:**
1. **Hospedagem:** opção A aprovada. O site fica no Netlify (endereço mantido) e o Firebase é só o backend.
2. **Contatos:** todos os e-mails, números de contato etc. entram **na entrega final**. Até lá, a política de privacidade e o rodapé usam um contato provisório claro ("em breve"). **O cadastro real não abre ao público antes de a política ter o contato real** (AB-080 e AB-082).
3. **Fotos:** só moradores aprovados (pode mudar no futuro; por isso a regra do Storage e do Firestore fica num único lugar, fácil de trocar).
4. **Eventos:** são abertos a todos, **mas alguns só para moradores**. Quem cria o evento (administrador ou desenvolvedor) escolhe a **visibilidade: "aberto a todos" ou "só moradores"** e o formulário pergunta isso sempre. O Calendário e a página Eventos mostram para quem não entrou só os eventos abertos; os de moradores aparecem para quem entrou e foi aprovado. As regras do Firestore aplicam isso (AB-100). *Interpretação a confirmar:* a página Eventos fica visível a todos para os eventos abertos, e o menu dos moradores traz todos.
5. **Cadastro recusado:** pode ter mensagem; por exemplo, o aviso de que **inquilino precisa da autorização do proprietário do imóvel**. A mensagem aparece no cadastro (antes de enviar) e na recusa; o texto é redigido por mim e aprovado por você. Não entra campo novo ("proprietário ou inquilino") sem a sua aprovação. A recusa permite um novo cadastro, com a mensagem (AB-082 e AB-091).
6. **Ocorrências:** o morador vê **só as próprias**; o mural mostra só atualizações gerais, sem endereço nem texto do relato.
7. **Espaço Pet:** o administrador modera **antes** de publicar (AB-103 e AB-104).
8. **Conta Google e cobrança:** os projetos Firebase e o Blaze começam na **conta da responsável** e passam para a conta da associação antes da entrega final. Em geral isso é possível dando acesso de proprietário à conta da associação e trocando a conta de cobrança; o passo a passo exato e os limites (conta de serviço, WIF, alertas) são confirmados na documentação oficial. **Nova issue AB-109:** guia e checklist da transferência, a executar antes da entrega final.
9. **Pessoas:** a responsável é a **primeira desenvolvedora** (criada por script que ela executa). O **primeiro administrador será o André**: ele se cadastra, a desenvolvedora aprova e muda o papel dele (AB-094), sem script.
10. **Java e downloads:** a responsável autoriza que eu instale o que o emulador exigir (por exemplo o JDK), **desde que antes eu diga de onde vou baixar, informe a fonte oficial e peça a permissão**. Sem Homebrew nesta máquina (binário oficial em `~/.local`). A mesma regra vale para qualquer outro download.

## 4. Riscos
- **LGPD e dados pessoais:** comprovante de residência (foto), endereço e telefone. Mitigação: apagar o comprovante ao decidir, regra de 30 dias, acesso só para administradores, política publicada antes do cadastro, sem CPF, fotos sem metadados.
- **Regras de segurança erradas** expõem dados: testes no emulador para cada papel e operação (negativos também), revisão de Security por onda.
- **Tomada de conta de administrador:** ninguém muda o próprio papel; sempre um desenvolvedor; primeiro desenvolvedor só por script.
- **Custo e abuso:** cadastros e uploads automatizados. App Check, limites de tamanho nas regras, alertas de orçamento.
- **CSP:** hoje bloqueia tudo que não é do próprio site. Firebase e reCAPTCHA precisam de hosts liberados; abrir o mínimo e testar (AB-072).
- **Peso do site:** o SDK do Firebase aumenta o pacote; usar só imports modulares e carregar só nas páginas que precisam.
- **Conta única e dependência de uma pessoa** (pergunta 8). **Netlify sem créditos** (seção 1).
- **Rotas protegidas e pré-renderização:** as páginas da área do morador não são pré-renderizadas; continuam `noindex`.

## 5. Arquitetura proposta
- Front em React + Vite como hoje, com a camada `src/services/` trocando os arquivos por Firestore e Storage sem lógica nos componentes. Configuração do Firebase por variáveis de ambiente do Vite, definidas por contexto no Netlify.
- Firestore em `southamerica-east1`; Storage nos EUA (cota gratuita); Auth por e-mail e senha com verificação de e-mail; App Check com reCAPTCHA.
- Coleções: `usuarios/{uid}` (papel, status, origem, data do aceite), `eventos`, `mural`, `ocorrencias`, `pets`, `parceiros`, `auditoria` (só inclusão). Papéis lidos pelas regras em toda operação.
- Rotas: `/area-do-morador/*` exige login e status aprovado; `/painel/*` exige administrador ou desenvolvedor. Pendente só vê "aguardando aprovação".
- A redução de fotos é feita no navegador com `canvas` (sem biblioteca), o que também descarta os metadados.
- Testes: regras no emulador (CI), unitários e de componentes como hoje, validação em navegador real ao fim de cada onda (como a da Onda 0).

## 6. Backlog (42 issues; números provisórios até a aprovação)
P1 = caminho crítico, P2 = necessário, P3 = pode esperar. Uma onda só começa depois do merge das issues de que depende; dentro da onda, as issues andam em paralelo. Tudo com base `staging`.

### Onda 1 — Fundação
| Issue | O quê | Prio | Depende | Quem |
|---|---|---|---|---|
| AB-068 | Guia de criação dos projetos Firebase, Blaze e alertas (R$ 10 e R$ 50) | P1 | — | eu escrevo, você executa |
| AB-069 | Pedido de autorização: dependências e permissões (`settings.json`, `.mcp.json`) | P1 | — | você aprova e aplica |
| AB-070 | Adaptar `ENTREGA-2.md` e `CLAUDE.md` à hospedagem decidida e ao WIF | P1 | resolvida (resposta 1) | eu |
| AB-071 | Camada de dados e configuração por ambiente (variáveis por contexto) | P1 | AB-069 | eu |
| AB-072 | CSP e cabeçalhos para Firebase e reCAPTCHA | P1 | AB-071 | eu |
| AB-073 | Emulador local e scripts npm | P2 | AB-069 | eu |
| AB-074 | WIF: guia e workflow que publica regras e índices em staging | P2 | AB-068 | você cria no Google Cloud |
| AB-075 | Pipeline do PR: testes das regras, CodeQL, `npm audit`, gitleaks, `dependabot.yml` | P2 | AB-073 | eu |
| AB-076 | Publicação das regras em produção com o Environment `production` | P2 | AB-074 | você aprova |
| AB-077 | Testes de fumaça contra o site de teste | P3 | AB-074 | eu |

### Onda 2 — Identidade
| Issue | O quê | Prio | Depende |
|---|---|---|---|
| AB-078 | Modelo `usuarios/{uid}`, regras do Firestore e testes no emulador | P1 | AB-073 |
| AB-079 | Regras do Storage (`image/*`, 2 MB, caminhos fixos) e testes | P1 | AB-073 |
| AB-080 | Política de privacidade e aceite obrigatório (você aprova o texto; contato provisório até a entrega final) | P1 | resposta 2 (contato na entrega final) |
| AB-081 | Login real (Tela 2) | P1 | AB-071, AB-078 |
| AB-082 | Cadastro real: sem CPF, com endereço, foto do comprovante reduzida e a mensagem sobre inquilino e proprietário | P1 | AB-078 a AB-081 |
| AB-083 | "Aguardando aprovação", verificação de e-mail e recuperação de senha | P2 | AB-081 |
| AB-084 | Script do primeiro desenvolvedor (você executa) | P2 | AB-078 |
| AB-085 | App Check com reCAPTCHA | P2 | AB-072, AB-081 |
| AB-086 | Origem do QR gravada no cadastro | P2 | AB-082 |
| AB-087 | Script de seed com dados fictícios | P2 | AB-078 |
| AB-088 | Excluir a própria conta | P3 | AB-082 |
| AB-089 | Guia da regra de ciclo de vida de 30 dias (você aplica) | P3 | AB-068 |

### Onda 3 — Painel
| Issue | O quê | Prio | Depende |
|---|---|---|---|
| AB-090 | Estrutura do painel e rotas por papel | P1 | AB-081 |
| AB-091 | Aprovar ou recusar cadastro (com a mensagem de recusa), apagando o comprovante | P1 | AB-090, AB-082 |
| AB-092 | Log de auditoria (somente inclusão) com tela | P1 | AB-091 |
| AB-093 | Lista de moradores e exclusão | P2 | AB-090 |
| AB-094 | Gestão de papéis (desenvolvedora); transforma o André em administrador | P2 | AB-090 |
| AB-095 | QR por reunião e contagem de cadastros por origem | P3 | AB-086, AB-090 |

### Onda 4 — Área do morador
| Issue | O quê | Prio | Depende |
|---|---|---|---|
| AB-096 | Tela 3: layout, menu e rotas só para aprovados | P1 | AB-083 |
| AB-097 | Mural: leitura pelos moradores e publicação pelo administrador | P1 | AB-090, AB-096 |
| AB-098 | Ocorrências: envio real | P1 | AB-096 |
| AB-099 | Ocorrências: quadro no painel | P1 | AB-090, AB-098 |
| AB-100 | Eventos criados pelo administrador ou desenvolvedor, com **visibilidade** (aberto a todos ou só moradores), espelho do Calendário | P2 | AB-090, AB-096 |
| AB-101 | Fotos de evento: envio reduzido e galeria | P2 | AB-079, AB-100 |
| AB-102 | Confirmar presença e link de reunião | P2 | AB-100 |
| AB-103 | Espaço Pet real, com fotos | P2 | AB-079, AB-096 |
| AB-104 | Moderação do Espaço Pet (antes de publicar) | P2 | AB-103 |
| AB-105 | Grupos de WhatsApp reais (placeholder até os números) | P3 | AB-096 |
| AB-106 | Faça parte real | P3 | AB-096 |
| AB-107 | Parceiros gerenciados pelo administrador | P3 | AB-090 |
| AB-108 | Validação final da Entrega 2 em navegador real | P1 | todas |
| AB-109 | Guia e checklist da transferência dos projetos Firebase e do faturamento para a conta da associação (você executa antes da entrega final) | P2 | AB-068 |

**Ordem prática:** o que não depende de contas externas já pode começar (AB-069, AB-070 e, depois da autorização das dependências, AB-071 e AB-073). O que publica no Firebase espera os projetos da AB-068.

## 7. Dependências e permissões
**Dependências a autorizar (cada uma com o pedido completo na AB-069: nome, versão, origem, documentação, motivo, alternativas, custo, impacto, riscos):** `firebase` (SDK web, Google), `firebase-tools` (dev: emulador e testes), `@firebase/rules-unit-testing` (dev) e uma biblioteca de QR code (opções comparadas na AB-069). Sem biblioteca de redução de imagem (`canvas` nativo).

**Mudanças no `.claude/settings.json` e `.mcp.json` (propostas por mim, aplicadas por você; hosts "a confirmar" na documentação oficial na AB-069):**
- Rede do sandbox: hosts do Google para o emulador e o MCP em staging (por exemplo `*.googleapis.com`; lista mínima a confirmar). `allowLocalBinding` já está ligado para o emulador.
- `.mcp.json` com o servidor oficial do Firebase, `--only auth,firestore,storage` e **só o projeto de staging**.
- Permissões: leitura do MCP liberada; escrita com confirmação; exclusão de dados e qualquer operação em produção negadas; `Bash(firebase deploy*)` negado para o agente (quem publica é o Actions). Liberar só os scripts do `package.json` do emulador.
- A pasta de credenciais do Firebase fica coberta pelo `denyRead` de `~/.config` já existente.

**Externo (você):** (os projetos começam na sua conta e vão para a da associação na AB-109) criar os dois projetos e os alertas (AB-068), ativar o Blaze, criar a Workload Identity no Google Cloud (AB-074), aplicar a regra de 30 dias no bucket (AB-089) e executar o script do primeiro desenvolvedor (AB-084).

## 8. Próximos passos
1. Você aprova o diagnóstico (com a interpretação do item 4 confirmada).
2. Eu crio as 42 issues no GitHub (AB-068 a AB-109) e envio a lista com os links.
3. Começo pela Onda 1, só o que não depende de contas externas, com PRs só para a `staging`. Antes de instalar qualquer coisa (o Java do emulador, por exemplo), digo a fonte oficial e peço a sua permissão.
