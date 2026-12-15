# Status do projeto

Consolidado em 14/12/2026, sobre a `staging` em `680f05b` (a `main` está em `bd414e4`).

## Resumo

- **Entrega atual:** 2, **autorizada em 15/12/2026** (Ondas 1 a 4). A Entrega 1 está encerrada (ver "Fechamento da Entrega 1"). Nenhuma issue de implementação da Entrega 2 nasce antes da aprovação do diagnóstico (AB-066).
- **Issues:** 66 (AB-001 a AB-066). Abertas até a promoção ou o merge: Mergeadas só na `staging` (a issue só fecha na promoção): AB-049 (#94), AB-050 (#95), AB-062 (#123) e AB-063 (#124); AB-064 (#129) aguarda o merge do PR #130.
- **PRs:** 65 com merge até a AB-063 (#125 a #128 entraram em 15/12/2026, só na `staging`). Abertos: #130 (AB-064), e os PRs desta AB-065 e da AB-066. Feitos pela responsável.
- **CI:** verde nos PRs #114 a #116 e na `main`.
- **Publicação:** o site público **já está no ar** no Netlify (projeto `associacao-moradores-bosque`) e é atualizado a cada merge na `main`.

## Fluxo de publicação (staging)

- `main` é o site público; `staging` é o site de teste (AB-057). Os PRs das issues têm base `staging`; a promoção `staging` → `main` é um PR aberto pelo agente e mergeado só pela responsável. Regras em `CLAUDE.md`, seção "Staging e produção".
- A `main` **não tem proteção de branch**, por decisão da responsável (o registro da AB-037 que citava um ruleset foi corrigido).
- **Estado em 14/12/2026:** a `staging` está 3 PRs à frente da `main` (#114 logo, #115 tema claro, #116 fluxo de staging). Nada disso está no site público.
- **Netlify:** o *Branch deploy* da `staging` foi configurado pela responsável; o primeiro build sai no próximo merge na `staging`. Endereço esperado: `https://staging--associacao-moradores-bosque.netlify.app`. Pelo que a documentação do Netlify informa (lida em 14/12), só deploy de produção custa créditos (15 cada; plano Free com 300 por mês, limite rígido); branch deploys e Deploy Previews custam 0.
- Para a promoção, o PR deve trazer `Closes #111, #112, #113` etc., porque o GitHub só fecha issues quando o merge chega à branch padrão (`main`).

## Prazo

O prazo definido era 04/12/2026, com as ondas 4 e 5 podendo ficar para o dia seguinte (D3 e D15). Ele não foi cumprido: os últimos merges da Entrega 1 são de 08/12/2026, com ajustes em 14/12/2026.

Falta: AB-049, AB-050, as pendências abaixo e o fechamento formal da Entrega 1. Novo prazo a definir pela responsável.

**Natal do Bosque:** aconteceu em 13/12/2026. A página Eventos ainda o mostra sem aviso de que já passou.

## Fechamento da Entrega 1 (15/12/2026)

**Entregue:** as 17 páginas públicas (Início, Quem somos, Calendário 2026-2027, Código de conduta, Grupos de WhatsApp, Ocorrências, Telefones úteis, Eventos, Fotos, Parceiros, Espaço Pet, Reuniões e atas, Faça parte, Serviços do Bosque, Login e Cadastro de exemplo e página de erro), com formulários de exemplo validados com `zod`, tema claro por padrão (escuro opcional), CI, `noindex` e o site no Netlify.

**Validação em navegador real** (Chrome, no site de teste e no público): 19 páginas × celular e computador × claro e escuro (76 combinações) com **0 violações do axe** (contraste medido), sem rolagem horizontal de 320 a 1920 px, cabeçalhos de segurança e `noindex` presentes. Prints em `docs/screenshots/entrega-1/` e `docs/screenshots/onda-0/` (AB-063 e AB-064).

**Pendências reais, ditas sem esconder:**
- **Promoção para a `main`:** as mudanças desde 14/12 (selo do Natal, senha forte, máscara de telefone) estão só na `staging`. Netlify sem créditos até 29/12/2026: não há promoção antes disso. As issues AB-049, AB-050, AB-062 e AB-063 só fecham na promoção.
- **Não verificado:** leitor de tela, Safari, Firefox e celulares físicos; o texto da Lei 2.662/2016.
- **Conteúdo que depende da responsável:** fotos do Natal do Bosque, link real do Código de conduta, contato oficial da associação.
- **Fora do que foi feito:** o CPF saiu do escopo (a Entrega 2 não coleta CPF), e a máscara foi só de telefone (AB-050).
- **Ruído de console só no site público:** avisos de CSP vindos de um script que o Netlify injeta na produção; o código do projeto não tem a causa.

## Autorizações recebidas

**15/12/2026**
- **Entrega 2 autorizada (Ondas 1 a 4).** O endereço do site **não muda** (a migração para o Firebase Hosting está em reavaliação). Os números de administradores dos grupos de WhatsApp ficam para a entrega da plataforma. Até 29/12/2026 o Netlify está sem créditos: tudo só na `staging`, sem promoção.

**14/12/2026**
- Escopo da Entrega 2 (`docs/ENTREGA-2.md`, incorporado ao `CLAUDE.md` na AB-056): Firebase, sem backend próprio. Execução **não autorizada** ainda.
- Fluxo com `staging` (AB-057), correção do nome acessível do logo (AB-058) e tema claro por padrão (AB-059).
- Alterações nas configurações do repositório no GitHub: aprovação de workflows de **todos** os colaboradores externos; Dependabot com alertas e atualizações de segurança ativos.
- A `main` continua sem proteção de branch.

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

- Ajustes pedidos: AB-046 a AB-055 (rodapé, senha, aviso de exemplo, seta de voltar, telefones, confirmação de presença, Reuniões e atas, teste instável).
- Regra de senha da AB-049: 8 a 16 caracteres, com maiúscula, minúscula e caractere especial; número não é exigido.
- Exceção na AB-054: a próxima reunião de "Reuniões e atas" é fictícia.

`docs/fontes/telefones.md` e `docs/fontes/feriados.md` ainda mostram esses pontos como pendentes; vale o registro acima.

## Pendências antes de publicar

Nada abaixo tem aprovação registrada no repositório.

**Conferir no navegador** (nenhum agente fez isso)
- [ ] Temas claro e escuro, inclusive o contraste.
- [ ] Larguras de 360 px (e 320 px, no logo) até telas grandes.
- [ ] Teclado e leitor de tela, especialmente o menu lateral, os formulários e o calendário.
- [ ] Ajustes de 08/12: rodapé (AB-046), ícone de olho (AB-047), aviso de exemplo (AB-048), seta "Voltar" (AB-051), telefones (AB-052), confirmação de presença (AB-053) e Reuniões e atas (AB-054).

A responsável aprovou no preview local o visual das AB-038, AB-039 e AB-040. Depois da aprovação da AB-040 ainda houve ajustes pequenos, não medidos em navegador.

**Conteúdo a revisar**
- [ ] Telefones (`docs/fontes/telefones.md`): abrir as três fontes e conferir número por número; plantão do SAMAE; se o SAMAE atende o Bosque da Mata; se SAMAE e Celesc (fora de `.gov.br`) valem como fonte; fonte da Celesc é notícia de 2024; a lista da Anatel não comprova atendimento em Tijucas (em especial 199, 198 e 181); categoria de 100, 180 e 181.
- [ ] Feriados (`docs/fontes/feriados.md`): abrir as fontes; municipais de 2027 (20/01 e 13/06) inferidos como anuais; 13/06 sem lei identificada; Lei municipal 2.662/2016 não lida; Lei estadual 18.531/2022 lida só pela citação no decreto; Data Magna no domingo ou em 11/08; calendário do TRE-SC não consultado; 25/11 não pesquisado.
- [ ] Textos redigidos pelos agentes: Início e Quem somos (ainda marcados como provisórios), Login, Cadastro, Ocorrências, Grupos de WhatsApp, Parceiros, Espaço Pet (lista, página e registro), Faça parte, Fotos, Eventos, Código de conduta, Telefones úteis e Serviços do Bosque.
- [ ] Regras de formulário a confirmar (`docs/status/AB-014.md`): senha, falta de confirmação de senha, espécies de pet, áreas de interesse, disponibilidade, limites de tamanho e campos obrigatórios.

- [ ] Reuniões e atas: aprovar a data e as pautas fictícias (10/03/2027, 19h) e a posição no menu.
- [ ] Confirmar presença: o número de pessoas inclui quem confirma? Aprovar os textos novos.
- [ ] Seta "Voltar": a página do pet e a página não encontrada ficam com duas voltas.

**Dados e privacidade**
- [ ] Definir como o prestador pede correção ou remoção do cadastro. Um cadastro removido continua no histórico do Git.
- [ ] Ainda não existe contato oficial da associação (o rodapé diz "em breve").
- [ ] Guardar o registro da autorização dos prestadores.
- [ ] Ao atender um pedido de remoção, remover o cadastro também no `servicos-do-bairro`.
- [ ] Decidir sobre um aviso de privacidade.
- [ ] Entrega 2: definir o tratamento dos nomes informados na confirmação de presença (inclusive de crianças) e se Reuniões e atas será só de moradores.

**Publicação** (`docs/PUBLICACAO.md`)
- [ ] Configurações do repositório no GitHub (AB-002): exigir aprovação para workflows de colaboradores externos, manter o token padrão só de leitura e, opcionalmente, ativar o Dependabot para as Actions.
- [ ] Criar o projeto no Netlify e aplicar os ajustes de segurança do passo 3.1.
- [ ] Verificar no site publicado os cabeçalhos, a CSP, o `noindex` e o recarregamento de rotas.

**Decisões pendentes**
- [ ] Rodapé: manter só os ícones ou mostrar também os rótulos "GitHub" e "Portfólio" (`docs/status/AB-012.md`).

**Capturas de tela** (`docs/screenshots/`, ainda não existe)
- [ ] Não há navegador automatizado no projeto e instalar dependência não está autorizado. A lista de capturas sugeridas está no README.

## Limitações conhecidas

**Confirmação de presença**
- É um exemplo: nada é enviado nem guardado. Quem preencher não fica registrado para o evento.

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

Os arquivos `docs/status/AB-XXX.md` registram as revisões de QA e Security. Em algumas (AB-023, AB-024, AB-029, AB-046, AB-047, AB-053 e AB-054), o resultado foi informado ao agente pelo coordenador. A AB-055, só de teste, não teve revisão separada.

Vários ajustes feitos depois das revisões passaram **só pelos testes automáticos**, sem nova revisão. Isso está explícito nas AB-026, AB-033, AB-034, AB-046, AB-047, AB-053 e AB-054.

O visual (claro/escuro, 360 px, leitor de tela) **não foi conferido em navegador pelos agentes**.

## Validação

**Local (11/12/2026, base `c764518`):** `npm run check` passou; 830 testes em `src` e 93 em `scripts`; build com 234 páginas; `npm audit --audit-level=high` sem vulnerabilidades; `noindex` nas 234 páginas.

**Depois dos ajustes de 14/12:** `src` com 831 testes passando e o CI dos PRs #114 a #116 verde.

**Em navegador real (14/12/2026):** 19 páginas × celular e computador × tema claro e escuro (76 combinações), com os cabeçalhos do `netlify.toml` simulados num servidor local. Resultado: 0 erros de console e de CSP, nenhuma rolagem horizontal de 320 a 1920 px, contraste medido sem falhas, tema sem "piscar", menu pelo teclado ok. Único achado do axe (nome do logo): corrigido na AB-058, com 0 violações depois e os 92 prints idênticos. Os prints e o relatório estão na branch `feature/validacao-entrega-1`, **sem PR**; o resumo está no comentário do PR #108.

**Conteúdo conferido em fontes oficiais (14/12/2026):** os três telefones do SAMAE, os feriados de 20/01 e 13/06 de Tijucas e os nomes dos códigos da Anatel. Seguem sem conferência: texto da Lei municipal 2.662/2016, Celesc no site oficial, cobertura dos códigos da Anatel em Tijucas e a regra da Data Magna (só por fonte secundária).

**Ainda não validado:** cabeçalhos e CSP no site real, leitor de tela de verdade, Safari e Firefox, celulares físicos.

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

Todos os PRs abaixo têm merge, exceto os das AB-064 e AB-065. "Commits" não conta o commit de merge. Nenhum passou de cinco.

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
| AB-036 (#36) | 5 | `AB-036-readme-status-final` | #90 | 5 |
| AB-037 (#38) | extra | `AB-037-configuracao-agentes` | #39 | 5 |
| AB-038 (#59) | extra | `AB-038-logo-associacao` | #60 | 4 |
| AB-039 (#61) | extra | `AB-039-texto-botao-tema` | #62 | 3 |
| AB-040 (#64) | extra | `AB-040-layout-largura` | #72 | 4 |
| AB-041 (#67) | extra | `AB-041-servicos-dados` | #71 | 2 |
| AB-042 (#68) | extra | `AB-042-servicos-pagina` | #82 | 2 |
| AB-043 (#69) | extra | `AB-043-servicos-categoria` | #85 | 3 |
| AB-044 (#70) | extra | `AB-044-pagina-profissional` | #89 | 3 |
| AB-045 (#65) | extra | `AB-045-calendario-sem-frase` | #66 | 2 |
| AB-046 (#91) | 6 | `AB-046-copyright-rodape` | #100 | 4 |
| AB-047 (#92) | 6 | `AB-047-olho-senha` | #104 | 3 |
| AB-048 (#93) | 6 | `AB-048-alinhar-aviso-exemplo` | #101 | 2 |
| AB-049 (#94) | 7 | — (aberta) | — | — |
| AB-050 (#95) | 8 | — (aberta) | — | — |
| AB-051 (#96) | 6 | `AB-051-seta-voltar` | #105 | 4 |
| AB-052 (#97) | 6 | `AB-052-telefones-so-numeros` | #102 | 3 |
| AB-053 (#98) | 7 | `AB-053-confirmar-presenca` | #103 | 5 |
| AB-054 (#99) | 6 | `AB-054-reunioes-e-atas` | #106 | 5 |
| AB-055 (#107) | 6 | `AB-055-teste-pet` | #108 | 2 |
| AB-056 (#109) | doc | `AB-056-escopo-entrega-2` | #110 (base `main`) | 2 |
| AB-057 (#111) | fluxo | `AB-057-fluxo-staging` | #116 (base `staging`) | 1 |
| AB-058 (#112) | extra | `AB-058-nome-acessivel-logo` | #114 (base `staging`) | 1 |
| AB-059 (#113) | extra | `AB-059-tema-claro-padrao` | #115 (base `staging`) | 1 |
| AB-060 (#117) | doc | `AB-060-status-14-12` | #118 (base `staging`) | 1 |
| AB-061 a AB-063 (#119, #123, #124) | extra e Onda 0 | ver `docs/status/` | #120, #126 e #125 (base `staging`) | 1 a 2 |
| AB-049 e AB-050 (#94, #95) | Entrega 1 | `AB-049-senha-forte`, `AB-050-mascara-telefone` | #127 e #128 (base `staging`) | 2 |
| AB-064 (#129) | validação | `AB-064-validacao-onda-0` | #130 (base `staging`) | 1 |
| AB-065 (#131) | doc | `AB-065-fechar-entrega-1` | este PR (base `staging`) | 1 |

"extra" são as issues criadas depois do backlog inicial; "doc" e "fluxo" não mudam o site.
