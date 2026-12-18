# Revisão geral do código (AB-113)

**Data:** 17/12/2026 · **Issue:** #194 · **Base revisada:** `staging` (depois dos PRs #191, #192 e #193) · **Tipo:** só leitura, nenhum código foi alterado.

Cinco revisores independentes leram o código em paralelo, cada um numa frente. Este documento junta os relatórios. Quando um achado está marcado **a confirmar**, o revisor não conseguiu provar. Nada aqui foi corrigido: as correções viram issues propostas (seção 8), que a responsável aprova antes de qualquer mudança.

## 1. Veredito

O código está **bom para o tamanho e a fase do projeto**: componentes pequenos (o maior tem 124 linhas), acessibilidade cuidadosa, comentários que explicam o "porquê", workflows e CSP rigorosos, e testes que verificam comportamento. Não foi encontrado XSS, segredo vazado nem pacote suspeito.

Os pontos de atenção são de quatro tipos:
1. **Regras do Firebase** com lacunas que só importam quando o Firebase for ligado (fotos de pet sem dono, recusado que se recadastra, quem cria desenvolvedor). **Devem ser resolvidas antes de ligar o Firebase.**
2. **Duplicação** nas telas e nos testes, que já causou pequenas divergências.
3. **CSS** com tokens mortos, valores repetidos sem nome e um contraste de elemento não textual abaixo do mínimo.
4. **Scripts de build** que falham em silêncio ou sem dizer qual rota quebrou.

## 2. Estado no início da revisão

| Verificação | Resultado |
|---|---|
| `gitleaks detect --no-git` | sem vazamentos |
| `npm audit --omit=dev` | 0 vulnerabilidades |
| `npm audit` completo | 14 moderadas, todas em dependências de desenvolvimento do `firebase-tools` (risco aceito na AB-073) |
| `npm audit signatures` | assinaturas verificadas, nenhuma inválida |
| CI da `staging` | verde (CI, Regras do Firebase, CodeQL) |
| Cobertura e tempo da suíte | **não medidos** (o revisor interrompeu `npm test -- --coverage` depois de 4 minutos) |

## 3. O que foi lido (e o que não foi)

| Frente | Lido | Não lido |
|---|---|---|
| 1. Telas | 49 arquivos de código de `src/pages` (~2,6 mil linhas) | CSS; os ~3,6 mil linhas de testes das páginas (só `grep`) |
| 2. Componentes, hooks, estilos | ~3 mil linhas em 82 arquivos | testes; `src/lib/servicos`, `src/lib/validation` |
| 3. Dados, serviços, rotas, scripts | ~40 arquivos, ~1,9 mil linhas | testes dos serviços e do prerender; não rodou lint, testes nem build |
| 4. Segurança | ~45 arquivos, ~2,2 mil linhas; `gitleaks`, `npm audit` | execução das regras; HSTS no Netlify; configurações do GitHub |
| 6. Responsabilidade única (seção 7b) | medição com ESLint em 114 arquivos e leitura das funções mais complexas | as demais funções, uma a uma |
| 5. Testes e CI | ~20 arquivos, ~1,5 mil linhas | ~65 arquivos de teste (só contagem e `grep`); `codeql.yml` inteiro |

## 4. Segurança (frente 4)

**Bom:** não há `dangerouslySetInnerHTML`, `innerHTML` (fora de testes), `window.open` nem `eval`; todo `target="_blank"` tem `rel="noopener noreferrer"`; `toWhatsAppLink` só monta a URL depois de normalizar o número; o `localStorage` guarda só o tema, com `try/catch`; workflows com `permissions` mínimas, actions por SHA, `persist-credentials: false`, `npm ci --ignore-scripts`, sem `pull_request_target`; CSP sem `unsafe-inline` nem curingas; regras com lista de campos permitidos, auditoria imutável e 719 linhas de testes.

| # | Sev. | Achado | Onde | Correção sugerida |
|---|---|---|---|---|
| S1 | média | **Usuário recusado pode se apagar e se recadastrar como pendente** com o mesmo uid; a recusa deixa de valer. Um teste garante que o recusado pode apagar a própria conta. | `firestore.rules:85-96`, `109-113`; `firestore-usuarios.test.js:280` | Impedir o `delete` do próprio documento quando `status == 'recusado'` (exclusão por administrador) ou manter registro de recusa. **Decisão de produto.** |
| S2 | média | **Qualquer morador aprovado sobrescreve as fotos de qualquer pet.** Não há dono no caminho nem coleção `pets`. | `storage.rules:65-71` | Antes de ligar o Storage ao app: `firestore.get(pets/{id}).data.donoUid == request.auth.uid` ou uid no caminho (como em `comprovantes`). |
| S3 | média | **Comentário e regra se contradizem:** o cabeçalho diz que mudar desenvolvedores é só por script, mas a regra deixa um desenvolvedor promover outro pelo cliente. | `firestore.rules:9-11`, `98-104` | Decidir qual versão vale e alinhar regra, comentário e teste. **Decisão de produto.** |
| S4 | média | **A política de privacidade diz "Não pedimos o seu CPF"**, mas o cadastro de exemplo da Entrega 1 ainda pede (a troca é a AB-082). Também cita exclusão de conta e "regra automática de 30 dias" que ainda não existem no repositório. | `Privacidade.page.jsx`; `schemas.js:79-88` | Avisar na política que o formulário de exemplo tem campos que o cadastro real não terá, ou publicar a política só depois da AB-082. |
| S5 | média | **Contato e controlador "em breve"** na política. A LGPD (art. 9º) pede identificação do controlador e canal do titular. | `Privacidade.page.jsx` | Bloquear a abertura do cadastro real até preencher. |
| S6 | baixa | Senha nova limitada a 16 caracteres e com regras de composição, contra 128 no login; a orientação atual (NIST SP 800-63B) prefere comprimento a composição. | `rules.js:92-100` | Se mantiver a regra, subir o máximo para pelo menos 64 e registrar a decisão. |
| S7 | baixa | O comprovante pode ser reenviado depois da decisão (recusado ou aprovado). | `storage.rules:49-53` | Exigir `status == 'pendente'` no `create, update`. |
| S8 | baixa | As regras de `eventos` só validam `visibilidade` e `titulo`. | `firestore.rules:137-143` | `keys().hasOnly([...])`, como em `usuarios`. |
| S9 | baixa | **A confirmar:** leitura de evento inexistente por administrador (`resource == null`) e `||` com erro; sem teste. | `firestore.rules:130-134` | Teste no emulador. |
| S10 | baixa | Cada operação faz `exists` e um ou mais `get` do mesmo documento; custo em leituras **a confirmar**. | `firestore.rules:25-45`, `storage.rules:28-34` | Guardar o `.data`; não é urgente. |
| S11 | baixa | CodeQL sem agendamento semanal nem push na `main`; sem `SECURITY.md` nem `CODEOWNERS`. | `codeql.yml` | Acrescentar `schedule`; criar `SECURITY.md`. |
| S12 | baixa | HSTS não aparece no `netlify.toml` (o Netlify costuma adicionar; **a confirmar** na documentação). `Cross-Origin-Opener-Policy: same-origin` quebraria login por popup (hoje só e-mail e senha). | `netlify.toml` | Confirmar; lembrar se entrar login do Google. |
| S13 | baixa | A mensagem de erro do `firebase-client` lista nomes de variáveis ausentes; cuidar para ela não chegar à tela do morador. | `firebase-client.js:27-30` | Mensagem genérica na UI (já registrado na #150). |

## 5. Telas (frente 1) e componentes e estilos (frente 2)

**Bom:** nenhuma tela passa de 139 linhas; todos os `useEffect` de carga cancelam; todo formulário usa `method="dialog"` e `noValidate`; foco no `h1` ao navegar, `ErrorSummary` com foco, regiões `role="status"/"alert"`, alvos de toque de 44px; `useTheme` com `useSyncExternalStore`; `prefers-reduced-motion` respeitado; comentários explicam o "porquê".

| # | Sev. | Achado | Onde | Correção sugerida |
|---|---|---|---|---|
| T1 | média | **Efeito de carga copiado em ~10 páginas** (`useState` + `failed` + `useEffect` com `active`), com 3 frases de erro diferentes ("Tente novamente mais tarde", "Recarregue a página", "Tente recarregar a página"). | `Eventos`, `Fotos`, `Parceiros`, `Reunioes`, `TelefonesUteis`, `EspacoPet`, `Pet`, `ServicosProfissional`, `Calendario/useDatas.js` | Hook `useAsyncData(fn, deps)` e componente de estado de carga/erro; ~150 linhas a menos. |
| T2 | média | **Mensagem e lógica de envio de exemplo duplicadas** (5 cópias de `SENT_MESSAGE`, mais `SUBMIT_STATUS_MESSAGES` com outro texto); páginas conferem `status` de jeitos diferentes. | `Cadastro`, `Login`, `RegistrarPet`, `Ocorrencias`, `FacaParte/texto.js`, `PresencaForm`, `ExampleFormNotice.jsx` | Hook `useExampleSubmit(form)` e uma constante única. |
| T3 | média | **O mesmo hook de hidratação em 3 arquivos** (`useIsReady`, `useIsReady`, `useHydrated`) e o mesmo mecanismo inline em mais 2. | `Cadastro`, `Login`, `FacaParte`, `useSearchState.js`, `useToday.js` | `hooks/useHydrated.js` único. |
| T4 | média | Ordem do resumo de erros montada à mão em 3 formulários. | `RegistrarPet`, `Ocorrencias`, `PresencaForm` | `useZodForm(schema, initial, { fieldOrder })`. |
| T5 | média | `especieLabel` existe duas vezes com comportamentos diferentes; o título da lista e o da página podem divergir. | `EspacoPet.page.jsx:16`, `Pet/petName.js:6` | Usar só `petName.js`. |
| T6 | média | **Contraste do contorno de "hoje" no calendário: 2,59:1** (mínimo WCAG 1.4.11 para elementos não textuais: 3:1). O axe da validação só mede texto, então não pegou. | `Calendario.css:160`, token `--color-accent` | Usar `--color-primary-strong` ou escurecer o token no claro. |
| T7 | média | Tokens mortos: `--color-focus` (nunca lido), `--color-whatsapp-hover` (nunca usado; no escuro daria 3,87:1), `--color-accent` (um uso). Comentário em `ProfessionalCard.css:84-89` diz "não há token" e o token existe. | `base.css:17,21,22,42,46,47` | Remover ou aplicar com contraste ≥ 4,5; corrigir o comentário. |
| T8 | média | Valores repetidos sem nome: `999px` (20×), `44px` (~40×), `calc(var(--radius) / 2)`, breakpoint `40rem` (7×) e uma exceção `480px`. | vários `.css` | Tokens `--radius-pill`, `--touch-target`, `--radius-small`; padronizar `40rem`. |
| T9 | média | `--page-max` vive em `Layout.css` mas é usado pelo `Footer`; o estilo geral do `h1` está em `Layout.css` e só no celular. | `Layout.css:4,34-39` | Mover para `base.css`. |
| T10 | média | O tema muda numa aba e não nas outras (falta o evento `storage`); `THEME_STORAGE_KEY` e os valores existem no hook e no `theme-init.js`. **A confirmar** se um teste mantém os dois iguais. | `useTheme.js:50-57`, `theme-init.js` | `storage` no `subscribe`, ou documentar a decisão. |
| T11 | média | `ErrorSummary` lê `document.getElementById` durante a renderização. | `ErrorSummary.jsx:47` | Decidir o link pela lista de campos do esquema. |
| T12 | média | **Conflito de texto com o formulário vivo:** ver S4. | | |
| T13 | baixa | Três cópias do bloco de checkbox (`CheckboxField`, `AceitePolitica`, item de `CheckboxGroup`); `field` e `fieldId` guardam o mesmo valor. | `Form/*`, `useZodForm.js:17` | Unificar. |
| T14 | baixa | Nomes misturando português e inglês sem regra visível (`falhou`/`failed`, `ativo`/`active`, `paragrafos`/`paragraphs`). | várias | Definir a regra no `CLAUDE.md` (domínio em português, mecânica em inglês) e aplicar. |
| T15 | baixa | Três selos de "texto provisório" (`ProvisionalTextMark`, `TextoProvisorio`, `ExampleBadge`); comentário de `TextoProvisorio.jsx:1` provavelmente defasado. | `QuemSomos`, `Inicio`, `Privacidade` | Unificar (a confirmar). |
| T16 | baixa | `Fotos.page.jsx:35-41` usa `<a role="link" tabIndex={0} aria-disabled>` sem `href`; `Pet.page.jsx:70` usa `key={alt}`; páginas de pet inexistente tratam "não encontrado" de dois jeitos. | | Botão `aria-disabled` como em `GruposWhatsapp`; `key={src}`; escolher um padrão. |
| T17 | baixa | `Calendario/MonthTable.jsx` chama `marksOf(day)` 3× por dia; ref dentro de ref em `Calendario.page.jsx:22-36`; `setClock` testa `MODE !== 'test'` em código de produção (`lib/date.js:11`); "© 2026" fixo no `Footer`; `Form.css` mistura 4 assuntos. | | Ver relatório da frente; baixa prioridade. |
| T18 | baixa | O texto jurídico da `Privacidade` (88 linhas) está dentro do componente; `Início` e `Quem somos` usam `content/`. | `Privacidade.page.jsx` | Mover para `content/privacidade.js`. |

## 6. Dados, serviços, rotas e scripts (frente 3)

**Bom:** SDK do Firebase só por `import()` dinâmico e nunca no prerender; serviços devolvem `structuredClone`; slugs validados contra path traversal; `buildPageMap` falha cedo; erros dos scripts em português e específicos; constantes nomeadas para as fontes dos dados.

| # | Sev. | Achado | Onde | Correção sugerida |
|---|---|---|---|---|
| D1 | média | **`dynamicPages` devolve `[]` em silêncio** se o parâmetro da rota dinâmica for renomeado: a página some do build sem erro. | `scripts/prerender.mjs:30-40` | Lançar erro quando há itens e não há rota dinâmica correspondente. |
| D2 | média | **Regra de id divergente:** o validador aceita `[A-Za-z0-9_-]{1,36}`, o prerender só `[a-z0-9-]`. Hoje os ids são numéricos; um id como `A1` passaria no runtime e quebraria o build. | `professionals.js:19`, `prerender.mjs:15` | Uma regra só, exportada de um lugar. |
| D3 | média | Erros de renderização do prerender não dizem a rota; se o bundle SSR faltar ou não exportar o esperado, o erro é cru. | `prerender.mjs:109-130` | Envolver com a rota na mensagem; validar as exportações. |
| D4 | média | **A validação zod não chega à camada de dados** (só os formulários); só `professionals` tem validador manual; cada serviço devolve "não encontrado" de um jeito (`null`, `undefined`, lista vazia). | `services/*`, `lib/servicos/professionals.js` | Esquemas zod por entidade e contrato único (`null`) **antes** de os dados virem do Firestore. |
| D5 | média | `verificadoEm: '2026-12-07'` fixo dentro do helper `telefone(...)`: um telefone novo herda a data de outro. | `data/telefones.js:19-25` | Data como parâmetro ou constante nomeada. |
| D6 | baixa | `escolherImplementacao`, `fonteDeDados` e `getFirebase{Auth,Firestore,Storage}` só são usados em testes (infraestrutura da AB-071, esperada); `reiniciarFirebaseParaTestes` é API de teste em código de produção. | `backend.js`, `firebase-client.js` | Revisar a interface ao ligar o primeiro serviço. |
| D7 | baixa | `getPets` reexportado em `entry-server.jsx` com o mesmo nome do serviço; comentários citam "API" quando a decisão é Firebase; `getFeriados(2028)` devolve `[]` em silêncio (a confirmar teste com `LAST_YEAR`). | `entry-server.jsx`, `services/index.js`, `feriados.js` | Renomear; atualizar comentários. |
| D8 | baixa | `excalidraw-to-svg.mjs` com `switch` de ~50 linhas e números mágicos; PNG depende de fontes da máquina. | `scripts/` | Extrair uma função por tipo. |

## 7. Testes e CI (frente 5)

**Bom:** 85 arquivos de teste (~9,1 mil linhas) para 110 de código; nomes que dizem o comportamento (exemplo: `BackLink`); helper `a11y.js` exige `reason` para desligar regra do axe; testes de segurança reais (`netlify.test.js`, `firebase-client.test.js`); CI com actions por SHA e permissões mínimas; testes das regras separados e seriais.

| # | Sev. | Achado | Onde | Correção sugerida |
|---|---|---|---|---|
| C1 | média | **Foco conferido cedo demais** no `BackLink` (`findByRole` resolve quando o `h1` existe, o foco vem depois no `useEffect`); passa hoje por coincidência de ordem. Já é a issue #190. | `BackLink.test.jsx:50,60,71,75` | `await waitFor(() => expect(h1).toHaveFocus())`; helper `expectHeadingFocused`. `Eventos.test.jsx:173,181,209` já faz certo. |
| C2 | média | **O CI não tem gitleaks**, que o `CLAUDE.md:75` promete; não há workflow de publicação de regras (`CLAUDE.md:76`, provavelmente futuro: a confirmar); `regras.yml` só roda em push na `staging`, não na `main`. | `.github/workflows/`, `CLAUDE.md` | Decisão do gitleaks pendente (A ou B); ajustar o `CLAUDE.md` ou o CI. |
| C3 | média | Cobertura gerada no CI sem `thresholds`: não protege contra queda. **Tempo da suíte não medido** (a execução com cobertura passou de 4 min; a confirmar se há teste travado ou só lentidão). | `vite.config.js:13-17` | Medir com `--reporter=verbose`; pôr um piso. |
| C4 | média | Duplicação de preparação: polyfill de `<dialog>` em 2 testes; "renderToString + hydrateRoot + espiar `console.error`" em 12; mocks de `services` reescritos em 13 arquivos em 3 estilos. | `BackLink.test.jsx`, `MenuDrawer.test.jsx`, `setup.js` | Mover para `src/test/` (polyfill em `setup.js`, helper de hidratação, fábrica de dados). |
| C5 | média | `Eventos.test.jsx:178` altera `Element.prototype.scrollIntoView` sem restaurar; vaza para os testes seguintes. | `Eventos.test.jsx:178` | `vi.spyOn` e `restoreAllMocks`. |
| C6 | baixa | Dependência de tempo real: `getToday()` contra `Date.now()` com `< 1000` ms; espera de 10 ms para provar que "nada muda". | `services.test.js:88-100`, `Eventos.test.jsx:29` | `vi.useFakeTimers()` e `setSystemTime`. |
| C7 | baixa | Nomes de teste vagos (`it('pluralize')`); `import ... from 'vitest'` redundante com `globals: true` (25 arquivos sim, outros não); `lib/validation/test-cpf.js` só serve a testes. | `text.test.js`, `categories.test.js` | Padronizar; mover para `src/test/`. |

## 7b. Responsabilidade única das funções (medição objetiva, 17/12/2026)

A pedido da responsável, as funções foram **medidas** com o ESLint que o projeto já usa, com regras temporárias de medição (nada foi instalado nem alterado): mais de 40 linhas de código por função, complexidade ciclomática acima de 8, mais de 4 parâmetros, mais de 15 instruções, aninhamento acima de 3. Escopo: `src/` e `scripts/`, **114 arquivos de código** (testes, `src/test` e `src/regras-test` fora). Depois, as funções mais complexas foram **lidas** para julgar se fazem uma coisa só.

**Resultado da medição:** só **22 funções** passaram de algum limite (17 de tamanho, 12 de complexidade, 1 de parâmetros, 2 de instruções, 0 de aninhamento; algumas em mais de um limite). O resto do código está dentro dos limites.

| Função | Medida | Julgamento (lido) |
|---|---|---|
| `ProfessionalById` (`ServicosProfissional.page.jsx:22`) | complexidade 15 | **Faz mais de uma coisa:** carrega o dado, calcula o título, decide o link de volta e mostra 4 estados. Dividir: hook de carga (T1) e componente de estado. |
| `ServicosDoBosque`, `ServicosCategoria` | complexidade 15 e 14; 62 e 44 linhas | **Mais de uma coisa:** carga em dupla, busca, filtro e estados. Mesmo remédio (T1) e separar a busca. |
| `Reunioes` | complexidade 11; 56 linhas | Carga, regra "ainda vale no próprio dia" e lista juntas. A regra pode ir para `lib/`. |
| `DayCell` (`MonthTable.jsx:51`) | complexidade 14; 48 linhas | Monta classes, o conteúdo e o link. **Dá para separar** (`dayCellClass`, conteúdo do dia). Legível como está. |
| `PresencaForm`, `RegistrarPet`, `Cadastro`, `Ocorrencias`, `FileField`, `MenuDrawer` | 74 a 93 linhas | Quase só JSX de formulário e atributos de acessibilidade; **uma responsabilidade** (renderizar o formulário), mas longos. Dividir por seção só se for ficar mais legível; o ganho real vem de T2 (`useExampleSubmit`) e T4. |
| `Calendario`, `EspacoPet`, `FacaParte`, `Login`, `Fotos`, `Privacidade` | 42 a 71 linhas | Tamanho vem do JSX. Aceitável. `Privacidade` pelo texto dentro do componente (T18). |
| `elementToSvg` e `normalizeElement` (`excalidraw-to-svg.mjs`) | complexidade 19 e 12; 44 linhas e 25 instruções; `arrowHead` com 5 parâmetros | **Faz muitas coisas** (um `switch` com geometria e montagem de texto por tipo). Extrair uma função por tipo (D8). Ferramenta interna, baixo risco. |
| `isValidProfessional`, `fileProblems`, `formatPhoneMask`, `FormField`, `useSearchState` | complexidade 9 a 13 | **Aceitável:** são listas planas de condições ou ramos de formato, cada uma com um propósito (validar, formatar). Não vale dividir só pelo número. |

**Leitura honesta da medição:** a complexidade nas páginas vem em boa parte de `&&` e ternários no JSX, o que infla o número sem esconder lógica. As funções que de fato misturam responsabilidades são as de carga mais exibição (`ProfessionalById`, `ServicosDoBosque`, `ServicosCategoria`, `Reunioes`) e o gerador de SVG. Isso coincide com o achado T1 e D8: **corrigir a duplicação de carga (Onda C) resolve a maior parte do problema de responsabilidade única.** Funções de menos de 40 linhas que não passaram nos limites **não foram lidas uma a uma**: um número baixo não prova uma responsabilidade só.

**Issue proposta** (junto à Onda C): dividir `ProfessionalById`, `ServicosDoBosque`, `ServicosCategoria` e `Reunioes` em carga e exibição, e `elementToSvg` em uma função por tipo; fixar os limites medidos como regras de lint de aviso (`max-lines-per-function` 60 para componentes, `complexity` 12, `max-params` 4), para a medição virar rotina.

## 8. Issues propostas, em ondas (para a responsável aprovar)

Nada abaixo foi criado nem alterado. Cada item seria uma issue de uma PR, com testes.

**Onda A: antes de ligar o Firebase (regras e política)**
- **A1** recusado não se recadastra (S1), com teste no emulador. *Precisa de decisão.*
- **A2** fotos de pet presas a um dono (S2).
- **A3** quem cria desenvolvedores: alinhar regra, comentário e teste (S3). *Precisa de decisão.*
- **A4** comprovante só no status `pendente`, `hasOnly` em `eventos` e teste de leitura de evento inexistente (S7, S8, S9).
- **A5** política de privacidade: texto sobre o cadastro de exemplo e bloqueio da abertura do cadastro real até haver controlador e contato (S4, S5).

**Onda B: build e camada de dados (antes da AB-081)**
- **B1** prerender: falhar em vez de sumir página; rota nos erros; unificar a regra de id (D1, D2, D3).
- **B2** contrato único dos serviços e esquemas zod por entidade (D4).
- **B3** telefones e nomes (D5, D7, T14).

**Onda C: duplicação nas telas**
- **C1** `useAsyncData` e componente de carga/erro com uma frase só (T1).
- **C2** `useExampleSubmit` e mensagem única; `useHydrated`; ordem de erros; `petName` único (T2 a T5).

**Onda D: CSS e componentes**
- **D1** contraste do contorno de hoje, tokens mortos e tokens novos (T6 a T9).
- **D2** unificar o checkbox, o `ErrorSummary` sem ler o DOM, `storage` do tema (T10, T11, T13).

**Onda E: testes e CI**
- **E1** `BackLink` (já é a #190, ampliar para o helper).
- **E2** gitleaks no CI (depende da decisão A ou B), CodeQL semanal, `SECURITY.md`, ajustar o `CLAUDE.md` (C2, S11).
- **E3** helpers de teste e relógio falso; medir o tempo e pôr piso de cobertura (C3 a C6).

**Recomendação:** fazer a **Onda A inteira antes de criar o Firebase em produção** (ela muda regras e política, que são baratas agora e caras depois), a **B1 e B2 junto da AB-081**, e deixar C, D e E para depois, em PRs pequenos.

## 9. O que esta revisão não verificou

- Execução das regras (os achados S1 a S3 e S7 a S9 vêm de leitura; S1 e S9 merecem teste novo).
- Cobertura e tempo da suíte; se os 85 arquivos de teste passam hoje numa execução completa.
- Contraste medido no navegador (os valores vêm de fórmula); leitor de tela; Safari e Firefox.
- CSS das telas; ~65 arquivos de teste (só contagem); dado pessoal em `capturas/`, `brand/` e `docs/`.
- Configurações do GitHub (proteção de branch, code scanning, secret scanning) e do Netlify (HSTS).
