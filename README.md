# Associação de Moradores — Bosque da Mata

[![CI](https://github.com/aline-volpatto/associacao-bosque-da-mata/actions/workflows/ci.yml/badge.svg)](https://github.com/aline-volpatto/associacao-bosque-da-mata/actions/workflows/ci.yml)

Site da Associação de Moradores do Parque Residencial Bosque da Mata (Tijucas/SC), evolução do catálogo [Serviços do Bosque](https://servicosbosquedamata.netlify.app). O objetivo é reunir num só lugar as atividades do bairro: calendário, eventos, telefones úteis, ocorrências, pets, voluntariado e os prestadores de serviço.

O projeto é construído por agentes de IA. A responsável pelo produto define o escopo, aprova o backlog, revisa e faz o merge de cada PR.

> **Situação:** Entrega 1. Os formulários são **exemplos**: ainda não funcionam e não enviam dados. O andamento e as pendências antes de publicar estão em [`PROJECT_STATUS.md`](PROJECT_STATUS.md).

## Telas

O desenho original está em [`docs/escopo/`](docs/escopo/). O cabeçalho tem o logo, o menu lateral, o botão de tema e o link "Área do morador".

| Página | Endereço | O que tem na Entrega 1 |
|---|---|---|
| Início | `/` | Título e apresentação do bairro (texto provisório) |
| Área do morador | `/area-do-morador` | Login de exemplo, sem autenticação |
| Cadastro | `/cadastro` | Cadastro de morador de exemplo |
| Quem somos | `/quem-somos` | Texto sobre a iniciativa (provisório) |
| Calendário | `/calendario` | 2026 e 2027, com feriados e eventos |
| Reuniões e atas | `/reunioes-e-atas` | Reunião fictícia com selo, sem link; ainda sem gravações ou atas |
| Código de conduta | `/codigo-de-conduta` | "Em breve" |
| Grupos de WhatsApp | `/grupos-de-whatsapp` | Dois grupos de exemplo, sem link |
| Ocorrências | `/ocorrencias` | Formulário de exemplo, com anexo de fotos |
| Telefones úteis | `/telefones-uteis` | Serviços e números, com botão para ligar |
| Eventos | `/eventos` | Só eventos reais (Natal do Bosque) |
| Fotos | `/fotos` | Link inativo até haver fotos |
| Parceiros | `/parceiros` | Exemplos fictícios com selo |
| Espaço Pet | `/espaco-pet` | Pets fictícios, página de cada pet e registro de exemplo |
| Faça parte | `/faca-parte` | Formulário de voluntariado de exemplo |
| Serviços do Bosque | `/servicos-do-bosque` | Busca, categorias e página de cada profissional |

A área exclusiva do morador (Tela 3 do desenho) fica para a Entrega 2.

## Stack

- React, React Router e Vite.
- `zod` para validar os formulários.
- Vitest, Testing Library e `axe-core` (acessibilidade) nos testes.
- ESLint.
- Fontes Marcellus e Cinzel via `@fontsource`, servidas pelo próprio site.
- Pré-renderização: o build gera um HTML por página ([`scripts/prerender.mjs`](scripts/prerender.mjs)).
- GitHub Actions: lint, testes com cobertura, build e `npm audit` em cada PR e na `main`.

Não há backend, variáveis de ambiente nem segredos.

## Como rodar

Requisitos: Node 22 ou superior (a versão do CI está em `.nvmrc`).

```bash
git clone https://github.com/aline-volpatto/associacao-bosque-da-mata.git
cd associacao-bosque-da-mata
npm ci          # instala as dependências do package-lock.json
npm run dev     # servidor local em http://localhost:5173
```

Para ver o build de produção:

```bash
npm run build
npm run preview   # http://localhost:4173
```

No `preview`, o HTML pré-renderizado de uma página interna só é servido com a barra no final (`/calendario/`). Os cabeçalhos do `netlify.toml` não são aplicados localmente.

## Como testar

```bash
npm run check   # lint, testes e build, nesta ordem
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/`, com pré-renderização |
| `npm run preview` | Serve o build localmente |
| `npm test` | Testes |
| `npm run test:watch` | Testes em modo observação |
| `npm run test:coverage` | Testes com cobertura |
| `npm run lint` | ESLint |
| `npm run check` | Lint, testes e build em sequência |
| `npm run excalidraw:png -- <arquivo>` | Exporta um `.excalidraw` para PNG |

Se a sua cópia tiver pastas em `.claude/worktrees/`, o `npm test` também roda os testes delas. Use `npm test -- --dir src` e `npm test -- --dir scripts`.

## Organização do código

```
src/
  routes.js          lista única das rotas (app, menu e pré-renderização)
  pages/             uma pasta por página, com estilos e testes
  components/        cabeçalho, menu, rodapé, campos de formulário etc.
  services/          único caminho das páginas até os dados
  data/              conteúdo estático (eventos, feriados, telefones, prestadores etc.)
  lib/               regras puras (calendário, busca, validação)
  content/           textos do Início e de Quem somos
  hooks/             lógica reutilizada pelos componentes
  styles/            tokens de cor, fontes e estilos globais
  assets/            ilustrações dos pets de exemplo
  test/              apoio aos testes
scripts/             pré-renderização e exportação Excalidraw para PNG
docs/                escopo, planejamento, fontes, publicação, status e imagens
brand/referencia/    identidade visual herdada do Serviços do Bosque
```

As páginas pedem os dados a `src/services`, de forma assíncrona. A ideia é que, na Entrega 2, os serviços passem a chamar a API sem reescrever as telas.

## Principais decisões

A lista completa (D1 a D18) está em [`docs/PLANEJAMENTO.md`](docs/PLANEJAMENTO.md). As mudanças posteriores estão em `docs/status/`.

- React na Entrega 1; Python (FastAPI) só na Entrega 2.
- Identidade visual igual à do Serviços do Bosque, com temas claro e escuro.
- Nenhum evento fictício. O calendário e a página Eventos usam a mesma fonte de dados.
- Calendário limitado a 2026 e 2027.
- Parceiros e pets são fictícios e levam o selo "Exemplo".
- Os Serviços do Bosque passaram a existir dentro da plataforma (AB-041 a AB-044). O site antigo continua no ar: um cadastro novo ou alterado precisa entrar nos dois.
- Site fora dos buscadores.

## Processo com agentes de IA

As regras que os agentes seguem estão em [`CLAUDE.md`](CLAUDE.md).

1. Um agente líder planeja a entrega; a responsável aprova o diagnóstico e o backlog.
2. Cada tarefa vira uma issue pequena (`AB-XXX`), com escopo e critérios de aceite.
3. Cada issue tem a própria branch, testes, lint e build.
4. Agentes separados fazem as revisões de QA e de Segurança.
5. O PR registra o andamento em `docs/status/AB-XXX.md` e traz uma imagem Excalidraw em [`docs/excalidraw/`](docs/excalidraw/), com no máximo cinco commits.
6. Só a responsável aprova e faz o merge.

Os agentes trabalham em ambiente restrito: não fazem deploy nem merge, e instalar dependência exige autorização.

Limite conhecido: os agentes não conferiram o visual em navegador (temas claro e escuro, largura de 360 px, leitor de tela). Veja [`PROJECT_STATUS.md`](PROJECT_STATUS.md).

## Segurança e LGPD

**Formulários** (login, cadastro, Ocorrências, registro de pet e Faça parte)
- São exemplos, com aviso visível. Nada é enviado nem guardado.
- Dos arquivos anexados são conferidos só nome, tipo e tamanho; o conteúdo não é lido.
- Não use senha real nem documentos reais.

**O que fica no navegador ou na URL**
- A escolha de tema é guardada no `localStorage`.
- O termo buscado em Serviços do Bosque vai para o endereço (`?q=`): fica no histórico do navegador e pode chegar aos registros da hospedagem.

**Dados de prestadores de serviço**
- Os cadastros têm nomes e telefones reais, publicados com autorização dos prestadores, confirmada pela responsável. Ela cobre o site, o repositório público e o botão de WhatsApp.
- A licença MIT vale para o código e **não** autoriza reutilizar esses dados ([`src/data/servicos/LEIA-ME.md`](src/data/servicos/LEIA-ME.md)).
- Um cadastro removido continua no histórico do Git. O canal para pedidos de correção ou remoção ainda não foi definido.

**Proteções do site** ([`netlify.toml`](netlify.toml))
- Política de segurança de conteúdo sem código embutido e com envio de formulários bloqueado (`form-action 'none'`), além de outros cabeçalhos de segurança. Eles só podem ser conferidos no site publicado.
- Links externos com `rel="noopener noreferrer"`.
- CI sem segredos e com permissão só de leitura.

**Fora dos buscadores:** cada página tem `<meta name="robots" content="noindex, nofollow">`, o `netlify.toml` envia `X-Robots-Tag: noindex, nofollow` e o `robots.txt` não bloqueia o rastreamento, para o buscador conseguir ler o `noindex`.

## Acessibilidade

A meta é WCAG 2.2 AA. Isso é uma meta, não uma certificação: não houve teste com leitor de tela nem em navegador pelos agentes.

Nos testes, `expectNoA11yViolations(container)` (`src/test/a11y.js`) roda o axe-core com as regras WCAG 2.0, 2.1 e 2.2 níveis A e AA e falha listando cada violação. O contraste de cores depende de layout real, que o ambiente de testes (jsdom) não calcula: essa regra fica desligada e precisa de conferência manual nos dois temas. Um teste só pode desligar outra regra informando o motivo, e os resultados "incomplete" do axe são ignorados.

## Publicação

A publicação é no Netlify e é feita pela responsável, seguindo [`docs/PUBLICACAO.md`](docs/PUBLICACAO.md). Antes, veja as pendências em [`PROJECT_STATUS.md`](PROJECT_STATUS.md).

## Roadmap

**Entrega 2**
- Login e área do morador funcionando; itens exclusivos saem do menu público.
- Backend em Python (FastAPI) no Google Cloud, com banco de dados e domínio próprio.
- Tela do administrador: ver inscritos, aprovar ou recusar pedidos e excluir moradores.
- O morador poderá excluir a própria conta.
- Links reais dos grupos de WhatsApp (falta definir os administradores).

**Entrega 3** — ainda não definida. Ideias citadas: kanban do administrador (destino das ocorrências) e pagamento.

## Capturas de tela

Pendentes. O projeto não tem navegador automatizado, então elas precisam ser feitas à mão. Sugestão, salvando em `docs/screenshots/`:

- Início nos temas claro e escuro, no computador.
- Início com o menu aberto, em 360 px de largura.
- Calendário em dezembro de 2026, claro e escuro.
- Ocorrências com as mensagens de erro (formulário vazio, após ENVIAR).
- Espaço Pet.

Não capture as páginas de categoria, de profissional nem resultados de busca dos Serviços do Bosque, que mostram dados reais.

## Imagens Excalidraw

As imagens dos PRs são exportadas por um script do próprio projeto (`scripts/excalidraw-to-png.mjs`):

```bash
npm run excalidraw:png -- docs/excalidraw/AB-001.excalidraw
```

Ele converte retângulos, elipses, losangos, linhas, setas e textos em SVG e gera o PNG com `@resvg/resvg-js`, sem navegador. Elementos não suportados (desenho à mão livre, imagens) geram aviso.

## Créditos

- Desenvolvido por [Aline Volpatto](https://github.com/aline-volpatto) · [portfólio](https://portfolio-aline-volpatto.netlify.app/).
- Ícone do GitHub no rodapé: Octicons — Copyright (c) GitHub, Inc. — MIT License.

## Licença

[MIT](LICENSE) para o código. Os dados de prestadores não estão incluídos nessa licença.
