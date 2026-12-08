# Status do projeto

Consolidado em 08/12/2026, no fechamento da Entrega 1 (AB-036).

## Resumo

- **Entrega atual:** 1. Nenhuma outra está autorizada.
- **Issues:** 45 (AB-001 a AB-045). 44 fechadas; falta a AB-036 (#36), esta.
- **PRs:** 44 com merge na `main`, feitos pela responsável. O PR da AB-036 (#90) está aberto, aguardando a revisão dela.
- **CI da `main`:** verde na execução do merge do PR #89.
- **Publicação:** não há registro de que o site tenha sido publicado.

## Prazo

O prazo definido era 04/12/2026, com as ondas 4 e 5 podendo ficar para o dia seguinte (D3 e D15). Ele não foi cumprido: em 08/12/2026 ainda havia merges da onda 4, e a AB-036 aguarda revisão.

Falta: revisão e merge do PR #90 pela responsável, pendências abaixo e publicação. Novo prazo a definir pela responsável.

## Autorizações recebidas

**04/12/2026**
- Diagnóstico, arquitetura e backlog da Entrega 1 (`docs/PLANEJAMENTO.md`, decisões D1 a D18).
- Dependências: as do `servicos-do-bairro` + `zod`, `axe-core` e `@resvg/resvg-js`.
- Pesquisa externa só para telefones úteis de Tijucas/SC e feriados de 2026 e 2027.
- Ajustes no `.claude/settings.json` (ver `docs/status/AB-037.md`).

**07/12/2026**
- Pedidos de ajuste: AB-038, AB-039, AB-040 e AB-045.
- Mudança de escopo: Serviços do Bosque dentro da plataforma (AB-041 a AB-044), com a confirmação de que os prestadores autorizaram a publicação.

**08/12/2026**
- Confirmações dadas no chat:
  - o rótulo do telefone 188 está ok;
  - a autorização dos prestadores cobre o site, o repositório público e o botão de WhatsApp;
  - o calendário pode ficar sem a Sexta-feira Santa de 2027 e sem aviso das pendências dos feriados.

`docs/fontes/telefones.md` e `docs/fontes/feriados.md` ainda mostram esses pontos como pendentes; vale o registro acima.

## Pendências antes de publicar

Nada abaixo tem aprovação registrada no repositório.

**Conferir no navegador** (nenhum agente fez isso)
- [ ] Temas claro e escuro, inclusive o contraste.
- [ ] Larguras de 360 px (e 320 px, no logo) até telas grandes.
- [ ] Teclado e leitor de tela, especialmente o menu lateral, os formulários e o calendário.

A responsável aprovou no preview local o visual das AB-038, AB-039 e AB-040. Depois da aprovação da AB-040 ainda houve ajustes pequenos, não medidos em navegador.

**Conteúdo a revisar**
- [ ] Telefones (`docs/fontes/telefones.md`): abrir as três fontes e conferir número por número; plantão do SAMAE; se o SAMAE atende o Bosque da Mata; se SAMAE e Celesc (fora de `.gov.br`) valem como fonte; fonte da Celesc é notícia de 2024; a lista da Anatel não comprova atendimento em Tijucas (em especial 199, 198 e 181); categoria de 100, 180 e 181.
- [ ] Feriados (`docs/fontes/feriados.md`): abrir as fontes; municipais de 2027 (20/01 e 13/06) inferidos como anuais; 13/06 sem lei identificada; Lei municipal 2.662/2016 não lida; Lei estadual 18.531/2022 lida só pela citação no decreto; Data Magna no domingo ou em 11/08; calendário do TRE-SC não consultado; 25/11 não pesquisado.
- [ ] Textos redigidos pelos agentes: Início e Quem somos (ainda marcados como provisórios), Login, Cadastro, Ocorrências, Grupos de WhatsApp, Parceiros, Espaço Pet (lista, página e registro), Faça parte, Fotos, Eventos, Código de conduta, Telefones úteis e Serviços do Bosque.
- [ ] Regras de formulário a confirmar (`docs/status/AB-014.md`): senha, falta de confirmação de senha, espécies de pet, áreas de interesse, disponibilidade, limites de tamanho e campos obrigatórios.

**Dados e privacidade**
- [ ] Definir como o prestador pede correção ou remoção do cadastro. Um cadastro removido continua no histórico do Git.
- [ ] Ainda não existe contato oficial da associação (o rodapé diz "em breve").
- [ ] Guardar o registro da autorização dos prestadores.
- [ ] Ao atender um pedido de remoção, remover o cadastro também no `servicos-do-bairro`.
- [ ] Decidir sobre um aviso de privacidade.

**Publicação** (`docs/PUBLICACAO.md`)
- [ ] Configurações do repositório no GitHub (AB-002): exigir aprovação para workflows de colaboradores externos, manter o token padrão só de leitura e, opcionalmente, ativar o Dependabot para as Actions.
- [ ] Criar o projeto no Netlify e aplicar os ajustes de segurança do passo 3.1.
- [ ] Verificar no site publicado os cabeçalhos, a CSP, o `noindex` e o recarregamento de rotas.

**Decisões pendentes**
- [ ] Rodapé: manter só os ícones ou mostrar também os rótulos "GitHub" e "Portfólio" (`docs/status/AB-012.md`).

**Capturas de tela** (`docs/screenshots/`, ainda não existe)
- [ ] Não há navegador automatizado no projeto e instalar dependência não está autorizado. A lista de capturas sugeridas está no README.

## Limitações conhecidas

**Conteúdo que depende de JavaScript**
- O HTML pré-renderizado de Eventos, Fotos, Parceiros, Telefones úteis, Espaço Pet, página do pet, Serviços do Bosque, categorias e profissionais mostra "Carregando…". Sem JavaScript, os telefones úteis e os contatos dos prestadores não aparecem.
- Feriados e eventos do calendário também só aparecem com JavaScript.

**Navegação**
- Endereço inexistente responde 200 no Netlify (fallback do SPA); `dist/404.html` fica sem uso.
- No `npm run preview`, o HTML pré-renderizado de página interna só é servido com barra no final.
- Nos Serviços do Bosque, o foco vai ao título ainda genérico antes de o nome aparecer, e a volta não devolve foco nem posição.
- 5 dos 132 cadastros não aparecem na busca pelo nome completo; todos são acessíveis pela categoria.
- O termo de busca vai para `?q=`: fica no histórico do navegador e pode chegar a registros do Netlify.

**Interface**
- Quem usa o tema escuro pode ver o texto do botão de tema do claro até o JavaScript carregar.
- Menu: arrastar de dentro do painel e soltar no fundo o fecha; com barra de rolagem fixa, a página pode se deslocar ao abrir.
- Os campos de formulário têm tamanho fixo em telas muito grandes.
- Em 320 px, "Associação de Moradores" e "Bosque da Mata" devem quebrar de linha (calculado, não visto).
- O destaque de foco do botão de arquivo depende de `:has()`.
- Fotos: o texto está no singular ("após o evento").
- Ocorrências: os telefones de emergência não são links; a mensagem de arquivo inválido só aparece ao enviar.
- O botão de WhatsApp usa texto branco sem token de cor, como na referência.
- Alguns navegadores podem oferecer salvar a senha do login de exemplo.

**Projeto e testes**
- `npm test` sem filtro também roda as cópias em `.claude/worktrees/`, quando existem.
- `eslint.config.js` não ignora `dist-ssr/`, que sobra se o build for interrompido.
- O axe não mede contraste no jsdom.
- A hidratação com o tema escuro não tem teste próprio em `src/lib/hydration.test.js`.
- `docs/excalidraw/AB-037.png` não está no repositório (há só o `.excalidraw`).

**Ideias registradas para depois** (não autorizadas)
- Responder 404 de verdade para endereço inexistente.
- Usar o `ExampleBadge` nos selos de texto provisório.
- Remover o trecho de link externo sem uso no menu.
- Serviços do Bosque: categorias como links na página do profissional, lista de telefones em componente próprio, mesma regra de identificador da pré-renderização e mais testes de navegação e acessibilidade.
- Regra de ESLint impedindo páginas de importar `src/data`.
- Aviso de risco à vida e reverificação periódica nos Telefones úteis.

## Revisões e testes

Os arquivos `docs/status/AB-XXX.md` registram as revisões de QA e Security. Em algumas (AB-023, AB-024 e AB-029), o resultado foi informado ao agente pelo coordenador.

Vários ajustes feitos depois das revisões passaram **só pelos testes automáticos**, sem nova revisão. Isso está explícito nas AB-026, AB-033 e AB-034.

O visual (claro/escuro, 360 px, leitor de tela) **não foi conferido em navegador pelos agentes**.

## Validação local (08/12/2026, base `f0bfc47`)

| Verificação | Resultado |
|---|---|
| `npm run check` | passou |
| Lint | sem erros |
| Testes | 843 em 57 arquivos, todos passando |
| Build | 233 páginas geradas |
| `npm audit --audit-level=high` | 0 vulnerabilidades |

### Verificação final de `noindex`

| Item | Resultado |
|---|---|
| Arquivos HTML em `dist/` | 233 |
| Com `<meta name="robots" content="noindex, nofollow">` | 233 |
| Sem a meta | 0 |
| `netlify.toml` | `X-Robots-Tag: noindex, nofollow` no bloco `/*` |
| `dist/robots.txt` | `Allow: /`, sem `Disallow` |

As 233 páginas são: 16 rotas fixas, 4 pets, 80 categorias, 132 profissionais e a página 404.

O cabeçalho `X-Robots-Tag` só pode ser confirmado no site publicado.

## Segurança

- Os status não registram achado crítico em aberto.
- AB-003: corrigida uma injeção de marcação no script Excalidraw.
- AB-037: dois achados altos na configuração dos agentes. Um foi tratado com regras de negação e proteção da `main` (informada pela responsável); o outro foi registrado como mitigado.
- Há itens de endurecimento da AB-037 ainda em aberto (não reverificados).
- LGPD: ver "Dados e privacidade" acima. Para a Entrega 2, o planejamento pede base legal, aviso de privacidade, acesso restrito e exclusão do comprovante após a aprovação do cadastro.

## Dependências e acessos externos

- Nenhuma dependência aguarda aprovação.
- Nenhum acesso externo aguarda aprovação.
- Netlify: a conta e o deploy são da responsável.
- Entrega 2 (não autorizada): `pip`, `pypi.org` e Google Cloud exigirão proposta própria.

## Riscos

| Risco | Situação |
|---|---|
| Publicar sem conferir o visual | Aberto |
| Telefone ou feriado errado | Aberto até a revisão das fontes |
| Prestador pedir remoção sem haver canal definido | Aberto |
| Lista de prestadores divergir do site Serviços do Bosque | Aberto: cadastro novo ou alterado precisa entrar nos dois |
| Alguém digitar dados reais num formulário de exemplo | Mitigado: avisos visíveis e nada é enviado nem guardado |
| Ocorrência urgente sem destinatário | Mitigado: aviso de exemplo e telefones de emergência |
| Indexação por buscadores | Mitigado: ver verificação de `noindex` |
| Custo de nuvem | Nenhum previsto na Entrega 1 |

## Issues, branches e PRs

Todos os PRs abaixo têm merge, exceto o da AB-036. "Commits" não conta o commit de merge. Nenhum passou de cinco.

| Issue | Onda | Branch (`feature/...`) | PR | Commits |
|---|---|---|---|---|
| AB-001 (#1) | 0 | `AB-001-base-do-projeto` | #37 | 4 |
| AB-002 (#2) | 1 | `AB-002-ci` | #40 | 3 |
| AB-003 (#3) | 1 | `AB-003-excalidraw-png` | #41 | 4 |
| AB-004 (#4) | 1 | `AB-004-identidade-visual-tema` | #44 | 3 |
| AB-005 (#5) | 1 | `AB-005-rotas-layout` | #45 | 3 |
| AB-006 (#6) | 1 | `AB-006-servicos-dados` | #42 | 3 |
| AB-007 (#7) | 1 | `AB-007-testes-acessibilidade` | #43 | 3 |
| AB-008 (#8) | 1 | `AB-008-netlify-publicacao` | #46 | 3 |
| AB-009 (#9) | 2 | `AB-009-pre-renderizacao` | #56 | 5 |
| AB-010 (#10) | 2 | `AB-010-cabecalho` | #55 | 4 |
| AB-011 (#11) | 2 | `AB-011-menu-hamburguer` | #63 | 3 |
| AB-012 (#12) | 2 | `AB-012-rodape` | #48 | 4 |
| AB-013 (#13) | 2 | `AB-013-selo-aviso-exemplo` | #50 | 3 |
| AB-014 (#14) | 2 | `AB-014-validacao-zod` | #53 | 4 |
| AB-015 (#15) | 2 | `AB-015-campos-acessiveis` | #54 | 3 |
| AB-016 (#16) | 2 | `AB-016-pesquisa-feriados` | #58 | 3 |
| AB-017 (#17) | 2 | `AB-017-pesquisa-telefones` | #57 | 4 |
| AB-018 (#18) | 2 | `AB-018-calendario-grade` | #52 | 4 |
| AB-019 (#19) | 2 | `AB-019-pagina-inicio` | #51 | 4 |
| AB-020 (#20) | 2 | `AB-020-pagina-quem-somos` | #49 | 3 |
| AB-021 (#21) | 2 | `AB-021-pagina-codigo-conduta` | #47 | 3 |
| AB-022 (#22) | 3 | `AB-022-grupos-whatsapp` | #73 | 2 |
| AB-023 (#23) | 3 | `AB-023-login-exemplo` | #74 | 2 |
| AB-024 (#24) | 3 | `AB-024-cadastro-moradores` | #81 | 3 |
| AB-025 (#25) | 3 | `AB-025-ocorrencias-formulario` | #76 | 3 |
| AB-026 (#26) | 3 | `AB-026-espaco-pet` | #83 | 2 |
| AB-027 (#27) | 3 | `AB-027-faca-parte` | #79 | 2 |
| AB-028 (#28) | 3 | `AB-028-parceiros` | #75 | 2 |
| AB-029 (#29) | 3 | `AB-029-telefones-uteis` | #80 | 3 |
| AB-030 (#30) | 3 | `AB-030-eventos` | #77 | 3 |
| AB-031 (#31) | 3 | `AB-031-fotos` | #78 | 3 |
| AB-032 (#32) | 4 | `AB-032-ocorrencias-fotos` | #84 | 2 |
| AB-033 (#33) | 4 | `AB-033-pagina-do-pet` | #88 | 2 |
| AB-034 (#34) | 4 | `AB-034-espaco-pet-registrar` | #86 | 4 |
| AB-035 (#35) | 4 | `AB-035-calendario-eventos-feriados` | #87 | 3 |
| AB-036 (#36) | 5 | `AB-036-readme-status-final` | #90 (aberto) | 5 |
| AB-037 (#38) | extra | `AB-037-configuracao-agentes` | #39 | 5 |
| AB-038 (#59) | extra | `AB-038-logo-associacao` | #60 | 4 |
| AB-039 (#61) | extra | `AB-039-texto-botao-tema` | #62 | 3 |
| AB-040 (#64) | extra | `AB-040-layout-largura` | #72 | 4 |
| AB-041 (#67) | extra | `AB-041-servicos-dados` | #71 | 2 |
| AB-042 (#68) | extra | `AB-042-servicos-pagina` | #82 | 2 |
| AB-043 (#69) | extra | `AB-043-servicos-categoria` | #85 | 3 |
| AB-044 (#70) | extra | `AB-044-pagina-profissional` | #89 | 3 |
| AB-045 (#65) | extra | `AB-045-calendario-sem-frase` | #66 | 2 |

"extra" são as issues criadas depois do backlog inicial.
