# Pedido de autorização — Entrega 2 (AB-069)

Issue #138 · Entrega 2 · Onda 1 (Fundação) · redigido em 16/12/2026.

Este documento reúne tudo o que precisa da sua decisão **antes** de instalar ou configurar qualquer coisa para o Firebase. Nesta issue **nada é instalado, nada é baixado e nenhum arquivo de permissões foi alterado**: o `.claude/settings.json` e o `.mcp.json` aparecem só como texto proposto, e quem aplica é você.

Pesquisa feita em 16/12/2026, só nos hosts que você autorizou (firebase.google.com, cloud.google.com, developers.google.com, docs.github.com, docs.netlify.com, www.npmjs.com). Cada dado traz o link e a data. Onde não deu para confirmar, está escrito **a confirmar**.

> Limite da pesquisa: as páginas do `www.npmjs.com` respondem **HTTP 403** à leitura direta (bloqueio do próprio site). Os dados do npm abaixo vêm de resultados de busca em `www.npmjs.com` (que às vezes mostram versões de datas diferentes) e, quando possível, foram cruzados com as notas de versão oficiais do Firebase. O que só veio da busca está marcado "a confirmar com `npm view`". Esse comando precisa de `registry.npmjs.org`, que não estava na lista de pesquisa; ele é liberado no sandbox para instalar, mas não o usei para pesquisar.

## 0. Contexto

- Decisão de 11/12/2026 (`docs/ENTREGA-2.md`): Firebase sem backend próprio, dois projetos (`staging` e `produção`), testes das regras no emulador, QR code por origem de cadastro, MCP do Firebase só em staging.
- A seção "Planejamento — Entrega 2" de `docs/PLANEJAMENTO.md` **não existe** neste ponto da `staging` (o arquivo só tem o planejamento da Entrega 1). Usei `docs/ENTREGA-2.md`, o `CLAUDE.md` e a issue #138 como base.
- Regra do `CLAUDE.md`: toda dependência precisa de autorização, com nome, versão, origem, documentação, motivo, alternativas, custo, impacto e riscos.
- O projeto já usa Node 22 (`.nvmrc`; `engines: >=22`), então os requisitos de Node abaixo são atendidos.

## 1. Fichas de dependências

### 1.1 `firebase` (SDK web) — dependência de produção

| Campo | Informação |
|---|---|
| Versão pretendida | **13.5.1** (publicada em 14/12/2026). Fonte: [notas de versão do SDK JS](https://firebase.google.com/support/release-notes/js), consultado em 16/12/2026. Fixar com `^13.5.1`. |
| Mantenedor/origem | Google / Firebase. Pacote oficial; código no repositório `firebase/firebase-js-sdk`. Licença Apache-2.0 (a confirmar com `npm view firebase license`; a [página no npm](https://www.npmjs.com/package/firebase) não abre por leitura direta). |
| Documentação | [Adicionar o Firebase ao app web](https://firebase.google.com/docs/web/setup) (16/12/2026). |
| Motivo | É o único caminho oficial para o site falar direto com Authentication, Firestore e Storage, sem backend próprio (decisão de 11/12). |
| Alternativas nativas | Chamar as APIs REST do Firebase com `fetch`: possível, mas teríamos de reimplementar login, renovação de token, cache e App Check. Mais código, mais risco de segurança. Não recomendo. |
| Custo | Gratuito. O que gera custo é o uso dos serviços (cotas gratuitas em [firebase.google.com/pricing](https://firebase.google.com/pricing), 16/12/2026: Firestore 1 GiB e 50 mil leituras/dia; Authentication 50 mil usuários ativos/mês). |
| Impacto | Roda no navegador. Com **imports modulares** (`firebase/app`, `firebase/auth`, `firebase/firestore`, `firebase/storage`, `firebase/app-check`) o empacotador remove o que não é usado ([doc](https://firebase.google.com/docs/web/setup), 16/12/2026). Tamanho final no pacote: **a confirmar** (medir com `vite build` na issue de instalação; carregar o Firebase só nas rotas do morador, com `import()` dinâmico, para não pesar nas páginas públicas). |
| Riscos | (1) Pacote grande se importado por inteiro: só imports modulares. (2) A chave de API do Firebase vai no navegador por desenho; a proteção está nas regras do Firestore/Storage e no App Check, não em esconder a chave. (3) Exige Node >= 20 no build (v12.0.0, [notas](https://firebase.google.com/support/release-notes/js)): atendido. (4) Muitas dependências transitivas: manter Dependabot e `npm audit`. |

### 1.2 `firebase-tools` — dependência de desenvolvimento (CLI, emulador, MCP)

| Campo | Informação |
|---|---|
| Versão pretendida | **15.40.0** (14/12/2026). Fonte: [notas de versão da CLI](https://firebase.google.com/support/release-notes/cli), 16/12/2026. Fixar versão exata (sem `^`), pois o MCP e o emulador mudam entre versões. |
| Mantenedor/origem | Google / Firebase (CLI oficial, repositório `firebase/firebase-tools`). Licença MIT, segundo a busca no [npm](https://www.npmjs.com/package/firebase-tools) (16/12/2026); a confirmar com `npm view firebase-tools license maintainers`. |
| Documentação | [Referência da CLI](https://firebase.google.com/docs/cli) (pede Node.js 18 ou mais novo; Node 22 atende) e [Emulator Suite](https://firebase.google.com/docs/emulator-suite/install_and_configure) (16/12/2026). |
| Motivo | Roda o emulador do Firestore/Auth/Storage para testar as regras no CI, faz `firebase deploy` (regras, índices, Hosting) e hospeda o servidor MCP oficial. |
| Alternativas nativas | Não há. Sem a CLI não há emulador local nem deploy do Hosting. Instalar a CLI global (`npm install -g`) ou o binário autônomo foge do repositório e perde a versão fixada; prefiro devDependency. |
| Custo | Gratuito. |
| Impacto | Só desenvolvimento e CI: **não entra no site**. Instalação grande (muitas dependências): aumenta o tempo do `npm ci` e o `package-lock.json`. Os JARs do emulador são baixados na primeira execução para `~/.cache/firebase/emulators/` ([doc](https://firebase.google.com/docs/emulator-suite/install_and_configure), 16/12/2026). |
| Riscos | (1) Árvore de dependências extensa: `npm audit`/Dependabot. (2) O emulador exige **Java 21** (seção 2). (3) Baixa binários na primeira execução (host a confirmar, seção 3). (4) `firebase deploy` pode alterar produção: ficará **negado** ao agente (seção 3). (5) Só o MCP e o deploy exigem login; o emulador não. |

### 1.3 `@firebase/rules-unit-testing` — dependência de desenvolvimento

| Campo | Informação |
|---|---|
| Versão pretendida | **6.0.0**, conferida com `npm view` no registro do npm em 16/12/2026 (a busca web havia indicado 5.0.2, que estava desatualizada). Licença Apache-2.0, 174 KB, publicada em 10/12/2026. **Ainda a confirmar:** a compatibilidade (peer) com `firebase` 13.x. |
| Mantenedor/origem | Google / Firebase (repositório `firebase/firebase-js-sdk`). Licença Apache-2.0 e 0 dependências, segundo a mesma busca; a confirmar. |
| Documentação | [Testes unitários das regras](https://firebase.google.com/docs/rules/unit-tests) (16/12/2026): "Use o módulo `@firebase/rules-unit-testing` para interagir com o emulador que roda localmente." |
| Motivo | Escrever testes que provam o que cada papel (morador, administrador, desenvolvedor, visitante) pode ou não fazer nas regras do Firestore e do Storage, rodando no Vitest que já usamos. |
| Alternativas nativas | Testar as regras à mão no console ou no emulador: não é repetível nem roda no CI. Não recomendo. |
| Custo | Gratuito. |
| Impacto | Só testes; não vai para o site. |
| Riscos | Depende do emulador (Java 21 e `firebase-tools`). Versão incompatível com o `firebase` instalado dá erro de teste: conferir o peer antes de instalar. |

### 1.4 Biblioteca de QR code (painel do administrador)

Uso: gerar, no navegador do administrador, o QR de `/cadastro?origem=<identificador>`. Basta saída em **SVG ou matriz de módulos**; a imagem é gerada no painel, sem servidor. Fonte dos dados da tabela: buscas em [www.npmjs.com](https://www.npmjs.com/search?q=QR+code) em 16/12/2026 (a leitura direta dá 403). Versões, tamanhos e datas exatas: **a confirmar com `npm view`**.

| | `uqr` | `qrcode-generator` | `qrcode` (node-qrcode) |
|---|---|---|---|
| Versão vista | 0.1.3 | 2.0.4 | 1.5.4 |
| Licença | MIT | MIT | MIT |
| Mantenedor | organização unjs (código em `unjs/uqr`; algoritmo adaptado do projeto Nayuki) | Kazuhiko Arase (usuário npm `kazuhikoarase`) | soldair e vigreco (`soldair/node-qrcode`) |
| Dependências | 0 | 0 (a confirmar) | 3 (nomes a confirmar) |
| Última versão | entre 2 e 8 meses atrás (os snapshots divergem) | cerca de 1 ano atrás | cerca de 2 anos atrás |
| Formato | módulo ES, SVG/matriz booleana, tree-shakable | fábrica `qrcode(tipo, correção)`; tabela/SVG/data URL | PNG/SVG/canvas; pensado para Node e navegador |
| Tamanho no navegador | a confirmar (pequeno, sem dependências) | a confirmar | a confirmar (maior, por ter dependências) |

Recomendação: **`uqr`**. Zero dependências (menos superfície de ataque), módulo ES que o Vite empacota e reduz, saída em SVG (nítida na impressão e acessível com `<title>`), licença MIT e organização de mantenedores conhecida (unjs). Ponto fraco: versão 0.x e mantenedores comunitários; se a checagem com `npm view` mostrar abandono, o plano B é `qrcode-generator` (mais antigo e estável, sem dependências). Descartaria `qrcode` por ter mais dependências e vir de um projeto pensado para Node, sem benefício para o nosso uso.

Alternativa nativa: o navegador não gera QR code. Escrever o algoritmo à mão está fora de cogitação (risco de erro e custo de manutenção).

Custo: gratuito. Riscos: (1) 0.x pode mudar a API: fixar a versão exata. (2) Conferir que o QR lê em celulares reais (teste manual na issue de instalação).

## 2. Java do emulador do Firestore

**Decisão da responsável (16/12/2026): não instalar Java no Mac por enquanto.** Os testes do emulador rodam **só no CI**, com `actions/setup-java` (Temurin 21). Se depois for preciso rodar local, o agente pede a permissão de novo, informando a fonte oficial. O Mac é um **M4 (Apple Silicon, arm64)**.

- **Versão mínima: Java 21.** A CLI 15.0.0 (10/12/2025) removeu o suporte a emuladores com Java abaixo de 21 ([notas da CLI](https://firebase.google.com/support/release-notes/cli), 16/12/2026). A página de instalação do Emulator Suite ainda diz "JDK 11 ou superior", mas está desatualizada; vale o 21.
- **No CI:** `actions/setup-java` fixada por SHA de commit, `distribution: temurin`, `java-version: 21`, como o repositório já faz com as outras actions (o SHA exato é conferido na AB-073). O job de testes mantém `permissions: contents: read` e **não recebe** credenciais nem `id-token: write`; o emulador usa um projeto fictício `demo-*`.
- Nada de `jdk.java.net`, `JAVA_HOME` ou download de JDK no Mac. **Nada foi baixado.**

## 3. Mudanças propostas (você aplica)

### 3.1 Hosts de rede do sandbox

- **Emulador:** roda em `localhost` (Firestore 8080, Auth 9099, Storage 9199, UI 4000; [doc](https://firebase.google.com/docs/emulator-suite/install_and_configure), 16/12/2026). O `settings.json` já tem `allowLocalBinding: true`; nada a acrescentar para rodar.
- **Download dos JARs do emulador (primeira execução):** a doc diz que a CLI baixa para `~/.cache/firebase/emulators/`, mas **não nomeia o host**. **A confirmar.** Plano seguro: na issue de instalação, rodar uma vez, ver qual host o sandbox bloqueia e trazer o nome para você aprovar.
- **MCP do Firebase em staging:** a [doc do servidor MCP](https://firebase.google.com/docs/cli/mcp-server) (16/12/2026) diz que o servidor roda local e que "algumas ferramentas (como certas do Firestore) repassam pedidos a um servidor MCP remoto ou serviço de backend", **sem listar hosts**. Hosts **a confirmar**. Os únicos nomes que a documentação oficial dá, só como serviços de API do Firebase, são `firestore.googleapis.com` e `firebase.googleapis.com` ([chaves de API](https://firebase.google.com/docs/projects/api-keys), 16/12/2026). Que a CLI/MCP use exatamente esses, e se também precisa de `identitytoolkit.googleapis.com` ou do host de login do Google, **não consegui confirmar**. Proponho liberar só depois de confirmar pelo bloqueio real do sandbox, um host por vez.
- Também **a confirmar**: se o MCP precisa de `registry.npmjs.org` (já liberado) para baixar o `firebase-tools` ao subir via `npx`.

Por isso **nenhum host novo entra no JSON**, e a revisão de Security (16/12/2026) reforça:
- O servidor MCP é um processo do Claude Code. Provavelmente o `allowedDomains` do sandbox vale só para os comandos Bash, e **não** para ele (**a confirmar**). Se for isso, liberar `firestore.googleapis.com` e afins não ajuda o MCP e só amplia a rede do Bash do agente, o que facilita contornar os bloqueios da seção 3.2.
- Como o emulador só roda no CI, **nenhum host do Google é necessário no Mac**.
- Nunca usar curinga como `*.googleapis.com` (inclui `storage.googleapis.com`, rota de saída para qualquer bucket). Se um dia for preciso, **um host literal por vez**, com a evidência do bloqueio real.

A lista continua exatamente a atual:

```json
"allowedDomains": [
  "github.com",
  "api.github.com",
  "uploads.github.com",
  "raw.githubusercontent.com",
  "objects.githubusercontent.com",
  "codeload.github.com",
  "registry.npmjs.org"
]
```

### 3.2 Permissões (allow/ask/deny): versão revisada pela Security

Nomes das ferramentas conforme a [doc do MCP](https://firebase.google.com/docs/cli/mcp-server) (16/12/2026). A classificação leitura/escrita/exclusão vem das descrições; a doc não a rotula. A doc também diz que `--only` **não remove** as ferramentas "core" (`firebase_login`, `firebase_init` etc.), por isso elas precisam estar listadas aqui.

**Princípio:** os padrões de `Bash(...)` são um freio, não uma barreira: o agente consegue contornar o texto com `node node_modules/.bin/firebase`, `npm exec`, `bash -c` ou um script novo no `package.json`. A proteção firme é: (1) nenhum host do Google no sandbox, (2) credenciais fora do alcance do agente, (3) uma conta Google sem papel algum na produção. Os `deny` abaixo reduzem o risco, mas não o substituem.

```json
{
  "permissions": {
    "allow": [
      "mcp__firebase__firebase_get_environment",
      "mcp__firebase__firebase_get_project",
      "mcp__firebase__firebase_list_apps",
      "mcp__firebase__firebase_get_sdk_config",
      "mcp__firebase__firebase_get_security_rules",
      "mcp__firebase__firebase_validate_security_rules",
      "mcp__firebase__firebase_read_resources",
      "mcp__firebase__firebase_deploy_status",
      "mcp__firebase__firestore_get_database",
      "mcp__firebase__firestore_list_databases",
      "mcp__firebase__firestore_get_index",
      "mcp__firebase__firestore_list_indexes",
      "mcp__firebase__firestore_list_collections"
    ],
    "ask": [
      "mcp__firebase__firebase_list_projects",
      "mcp__firebase__firestore_get_document",
      "mcp__firebase__firestore_list_documents",
      "mcp__firebase__firestore_query_collection",
      "mcp__firebase__firestore_run_aggregation_query",
      "mcp__firebase__firestore_add_document",
      "mcp__firebase__firestore_update_document",
      "mcp__firebase__firestore_create_index",
      "mcp__firebase__storage_get_object_download_url",
      "mcp__firebase__auth_get_users",
      "Edit(.github/workflows/**)",
      "Edit(.firebaserc)",
      "Edit(firebase.json)"
    ],
    "deny": [
      "mcp__firebase__firebase_deploy",
      "mcp__firebase__firebase_create_project",
      "mcp__firebase__firebase_login",
      "mcp__firebase__firebase_logout",
      "mcp__firebase__firebase_init",
      "mcp__firebase__firebase_update_environment",
      "mcp__firebase__firebase_create_app",
      "mcp__firebase__firebase_create_android_sha",
      "mcp__firebase__firestore_create_database",
      "mcp__firebase__firestore_update_database",
      "mcp__firebase__firestore_create_backup_schedule",
      "mcp__firebase__firestore_update_backup_schedule",
      "mcp__firebase__firestore_delete_document",
      "mcp__firebase__firestore_delete_database",
      "mcp__firebase__firestore_delete_index",
      "mcp__firebase__firestore_delete_backup",
      "mcp__firebase__firestore_delete_backup_schedule",
      "mcp__firebase__auth_update_user",
      "mcp__firebase__auth_set_sms_region_policy",
      "Bash(firebase deploy*)",
      "Bash(firebase hosting:*)",
      "Bash(firebase projects:*)",
      "Bash(firebase login*)",
      "Bash(firebase use*)",
      "Bash(npm run deploy*)",
      "Bash(npm exec*)",
      "Bash(npm x *)",
      "Bash(*node_modules/.bin*)",
      "Bash(*node_modules/firebase-tools*)",
      "Bash(bash -c*)",
      "Bash(sh -c*)",
      "Bash(zsh -c*)",
      "Edit(.claude/**)",
      "Edit(.mcp.json)",
      "Read(~/.config/**)",
      "Read(~/.config/configstore/**)",
      "Read(~/.config/gcloud/**)",
      "Read(**/firebase-debug.log)",
      "Read(**/.firebase/**)"
    ]
  }
}
```

**O que mudou frente à primeira versão, por achado da Security:**
- **Contorno do deny de deploy (alto):** acrescentados `npm exec`, `node_modules/.bin`, `bash/sh/zsh -c`. O `allow` atual `Bash(npm run *)` deve ser **trocado por uma lista fechada de scripts** (`npm run lint`, `npm run check`, `npm run build`, `npm test*`), senão o agente cria um script novo no `package.json` que chama o deploy. Mudanças nos `scripts` do `package.json` passam por revisão no PR.
- **Ferramentas core de escrita (alto):** `firebase_login`, `firebase_init`, `firebase_create_app`, `firebase_create_android_sha`, `firestore_create_database`, `firestore_update_database` e os agendamentos de backup passam de `ask` para `deny`. Ficam em `ask` só as escritas de documento e de índice.
- **Leituras com dados pessoais (médio):** leitura de documentos, consultas, `auth_get_users`, `firebase_list_projects` e URL de download do Storage (traz token) passam de `allow` para `ask`. Em staging o dado é fictício, mas "só staging" depende da conta e do `.firebaserc`.
- **Guardrails editáveis pelo agente (médio):** `Edit` em `.claude/**` e `.mcp.json` negado; em `.github/workflows/**`, `.firebaserc` e `firebase.json` fica `ask`, porque as próximas issues precisam alterar os workflows. `enableAllProjectMcpServers` deve ficar **desligado** e o servidor do `.mcp.json` aprovado à mão.
- **Credenciais (médio):** `Read` negado para `~/.config`, o `configstore` e o `gcloud` (onde ficam o refresh token da CLI e as credenciais padrão), e para `firebase-debug.log` e `.firebase/`; esses logs entram no `.gitignore`.
- Retirado o padrão `Bash(*firebase-tools*)` que a revisão sugeriu, porque bloquearia `npm install firebase-tools` e `npm view`, que as próximas issues usam.

**Ainda a confirmar:** o comportamento real de `ask: "mcp__firebase__..."` com o prefixo do servidor (testar com `/permissions` depois de aplicar); se o deny de `Bash(npx *)` afeta o MCP (a Security acha que não, porque o MCP não passa pela ferramenta Bash); e se o `denyRead` do sandbox vale para a ferramenta Read, motivo dos `Read(...)` acima.

### 3.3 `.mcp.json` (servidor oficial do Firebase, só staging): versão revisada

Modelo baseado na [doc do servidor MCP](https://firebase.google.com/docs/cli/mcp-server) (16/12/2026), com **duas diferenças** em relação à primeira versão, por pedido da Security: **sem `npx -y`** (que baixa e executa código sem lockfile e contorna a política de "sem npx") e `--dir` **absoluto**, como a doc pede. O `firebase-tools` entra como devDependency com **versão exata e lockfile** (instalado com `npm ci --ignore-scripts`, como o CI já faz); o MCP é lançado a partir dele.

```json
{
  "mcpServers": {
    "firebase": {
      "command": "node",
      "args": [
        "node_modules/firebase-tools/lib/bin/firebase.js",
        "mcp",
        "--dir",
        "/Users/alinev/Desktop/projetos_pessoais/associacao-bosque-da-mata",
        "--only",
        "auth,firestore,storage"
      ]
    }
  }
}
```

O caminho exato do binário (`lib/bin/firebase.js`) é **a confirmar depois de instalar** o `firebase-tools` (AB-073). A chave `firebase` deve combinar com o prefixo `mcp__firebase__` da seção 3.2.

**Como garantir "só staging" (defesa em camadas):**
- **Conta separada (decisão da responsável, item 10):** uma conta Google só para o login do MCP, **sem nenhum papel no projeto de produção**. O melhor é dar a ela só papéis de leitura no Firestore, no Auth e no Storage de staging, em vez de Editor. Teste de aceite: `firebase_list_projects` não pode listar a produção.
- **IDs:** o `.firebaserc` do repositório guarda só o alias `staging`. O ID do projeto de produção **não** aparece no repositório local: fica só nas variáveis do Environment `production` do GitHub, usado no CI via `--project`.
- **Credenciais:** nunca rodar `firebase login` com a conta pessoal nesta máquina (a CLI guarda a conta em `~/.config/configstore/`, compartilhada). Iniciar o login do MCP com `GOOGLE_APPLICATION_CREDENTIALS`, `GOOGLE_CLOUD_PROJECT`, `GCLOUD_PROJECT` e `FIREBASE_TOKEN` não definidas.
- **Risco restante:** o MCP roda fora do sandbox (**a confirmar**) e pode ser induzido, por dado do Firestore, a usar a conta. Por isso a conta tem o menor privilégio possível e os dados do staging são fictícios.

## 4. Quadro-resumo: responda "aprovo" ou "não"

| # | Item | Decisão pedida | Risco |
|---|---|---|---|
| 1 | `firebase` 13.5.1 (produção) | Aprovo instalar com imports modulares e carregamento só nas rotas do morador? | Médio: pacote grande se mal usado; chave pública por desenho, protegida por regras e App Check |
| 2 | `firebase-tools` 15.40.0 (dev, versão exata) | Aprovo instalar como devDependency? | Médio: árvore grande de dependências; baixa JARs do emulador; deploy negado ao agente |
| 3 | `@firebase/rules-unit-testing` 6.0.0 (dev; peer com `firebase` a confirmar) | Aprovo instalar, depois de eu confirmar o peer com `firebase`? | Baixo: só testes |
| 4 | Biblioteca de QR code: `uqr` (plano B `qrcode-generator`) | Aprovo `uqr`, depois de eu confirmar licença, última versão e tamanho? | Baixo: 0 dependências, mas versão 0.x |
| 5 | Java 21 (emulador) | **Resolvido (16/12/2026):** sem Java no Mac; testes do emulador só no CI (`actions/setup-java`, Temurin 21). | — |
| 6 | Rede do sandbox: hosts do download do emulador e do MCP | **Resolvido (16/12/2026):** nenhum host do Google entra no sandbox; se um dia for preciso, um host literal por vez. | — |
| 7 | Permissões do MCP (`allow`/`ask`/`deny` da seção 3.2) | Aprova o texto para você aplicar no `.claude/settings.json`? | Médio: a classificação leitura/escrita é inferência; revisar ao listar as ferramentas |
| 8 | `firebase deploy`, `login` e `use` negados ao agente | Aprova (deploy só pelo GitHub Actions e por você)? | Baixo |
| 9 | `.mcp.json` fixado em `firebase-tools@15.40.0`, `--only auth,firestore,storage`, só staging | Aprova o texto para você criar o arquivo? | Médio: "só staging" depende do `.firebaserc` e da conta; a confirmar |
| 10 | Conta Google separada, só com acesso ao staging, para o login do MCP | Aprova essa conta separada? | Baixo; reduz o risco de tocar produção |

Depois das respostas, as instalações e as configurações viram issues próprias da Onda 1, cada uma com plano aprovado por você antes de começar.

## 5. Respostas da responsável (16/12/2026) e revisão de Security

**Correção da responsável:** o Mac é um M4 (Apple Silicon, aarch64), não macOS 12 com Intel.

| # | Resposta |
|---|---|
| 1 e 2 | Aprovados: `firebase` e `firebase-tools`. |
| 3 | Aprovado após confirmar o peer com `firebase` 13: `npm view` mostra `peerDependencies: firebase ^13.0.0` para o `@firebase/rules-unit-testing` 6.0.0. **Condição cumprida.** |
| 4 | Aprovado o `uqr` após `npm view`: versão 0.1.3, licença MIT, 79 KB, **sem dependências de execução**. Plano B: `qrcode-generator`. **Condição cumprida.** |
| 5 | Sem Java no Mac por enquanto; testes do emulador só no CI (Temurin 21). Se depois precisar local, o agente pede de novo. |
| 6 | Aprovado, um host por vez. |
| 7, 8 e 9 | Texto aprovado; a responsável aplica. **Atenção:** as seções 3.2 e 3.3 acima são a versão **revisada pela Security**, que substitui a primeira; ela deve ser a aplicada. |
| 10 | Aprovado: a responsável cria uma conta Google só com acesso ao staging. |

**Revisão de Security (agente independente, 16/12/2026):** o PR pode ser mergeado, mas o JSON da primeira versão **não devia ser aplicado**. Achados altos: o `deny` era contornável por `node` e `npm run`; o `ask` deixava ferramentas core de escrita (`firebase_login`, `firebase_init`, `firestore_create_database`…) só com pergunta; a premissa dos hosts de rede estava errada. Médios: produção alcançável por outros caminhos, leituras de dados pessoais em `allow`, `npx -y` sem lockfile, o agente poder editar os próprios guardrails e credenciais legíveis. Todos tratados nas seções 3.1 a 3.3. Fica **a confirmar** (a Security não conseguiu verificar): se o MCP roda fora do sandbox de Bash, se o `denyRead` vale para a ferramenta Read, se as ferramentas de Firestore e Storage aceitam um parâmetro de projeto, o SHA do `actions/setup-java`, o host de download dos JARs do emulador e o comportamento de `--dir`.

**Próximas issues (cada uma com plano aprovado antes de começar):** AB-071 (instala `firebase`, camada de dados), AB-073 (instala `firebase-tools` e `@firebase/rules-unit-testing`, emulador no CI) e a do QR code na AB-095 (instala o `uqr`).
