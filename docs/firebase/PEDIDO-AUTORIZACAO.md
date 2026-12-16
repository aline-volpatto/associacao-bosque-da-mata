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

- **Versão mínima: Java 21.** A CLI 15.0.0 (10/12/2025) removeu o suporte a emuladores com Java abaixo de 21, e a 14.19.0 (08/10/2025) já avisava ([notas da CLI](https://firebase.google.com/support/release-notes/cli), 16/12/2026). A [doc do emulador do Firestore](https://firebase.google.com/docs/emulator-suite/connect_firestore) diz "Upgrade to Java 21 or later" (16/12/2026), e a [doc do Google Cloud](https://docs.cloud.google.com/firestore/native/docs/emulator) repete (16/12/2026).
- Atenção: a página de instalação do Emulator Suite ([link](https://firebase.google.com/docs/emulator-suite/install_and_configure), 16/12/2026) ainda diz "JDK 11 ou superior". Está **desatualizada**; vale a exigência de 21 das notas da CLI.
- **Fonte oficial do download para macOS: a confirmar.** A doc do Firebase aponta para `jdk.java.net` (builds OpenJDK), mas esse host **não está na lista de pesquisa autorizada**: a consulta foi bloqueada e não a contornei. **A confirmar: pedir autorização para consultar `jdk.java.net`** (JDK 21 e a build para o seu Mac). Outros fornecedores (por exemplo `adoptium.net`) também exigiriam pedir o host.
- Também **a confirmar**: se o JDK 21 roda no macOS 12 deste Mac e qual build usar (Apple Silicon `aarch64` ou Intel `x64`; o `gitleaks` de `~/.local/bin` já mostrou que um executável de arquitetura errada não roda aqui).
- Sem Homebrew neste Mac: o plano é baixar o arquivo `.tar.gz` oficial, descompactar em `~/.local/` e apontar `JAVA_HOME`, sem `sudo`. **Nada foi baixado.** Só instalo depois de informar a fonte oficial confirmada e você dar a permissão.
- Se faltar memória: `export JAVA_TOOL_OPTIONS="-Xmx4g"` ([doc](https://firebase.google.com/docs/emulator-suite/install_and_configure), 16/12/2026).

## 3. Mudanças propostas (você aplica)

### 3.1 Hosts de rede do sandbox

- **Emulador:** roda em `localhost` (Firestore 8080, Auth 9099, Storage 9199, UI 4000; [doc](https://firebase.google.com/docs/emulator-suite/install_and_configure), 16/12/2026). O `settings.json` já tem `allowLocalBinding: true`; nada a acrescentar para rodar.
- **Download dos JARs do emulador (primeira execução):** a doc diz que a CLI baixa para `~/.cache/firebase/emulators/`, mas **não nomeia o host**. **A confirmar.** Plano seguro: na issue de instalação, rodar uma vez, ver qual host o sandbox bloqueia e trazer o nome para você aprovar.
- **MCP do Firebase em staging:** a [doc do servidor MCP](https://firebase.google.com/docs/cli/mcp-server) (16/12/2026) diz que o servidor roda local e que "algumas ferramentas (como certas do Firestore) repassam pedidos a um servidor MCP remoto ou serviço de backend", **sem listar hosts**. Hosts **a confirmar**. Os únicos nomes que a documentação oficial dá, só como serviços de API do Firebase, são `firestore.googleapis.com` e `firebase.googleapis.com` ([chaves de API](https://firebase.google.com/docs/projects/api-keys), 16/12/2026). Que a CLI/MCP use exatamente esses, e se também precisa de `identitytoolkit.googleapis.com` ou do host de login do Google, **não consegui confirmar**. Proponho liberar só depois de confirmar pelo bloqueio real do sandbox, um host por vez.
- Também **a confirmar**: se o MCP precisa de `registry.npmjs.org` (já liberado) para baixar o `firebase-tools` ao subir via `npx`.

Por isso **nenhum host novo entra no JSON hoje**. A lista continua igual à atual; cada host confirmado e aprovado por você é acrescentado nela:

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

### 3.2 Permissões (allow/ask/deny)

Nomes das ferramentas conforme a [doc do MCP](https://firebase.google.com/docs/cli/mcp-server) (16/12/2026). A classificação leitura/escrita/exclusão é **inferência a partir das descrições**; a doc não a rotula. Conferir ao listar as ferramentas. A chave do servidor é `firebase`. Acrescentar às listas existentes:

```json
{
  "permissions": {
    "allow": [
      "mcp__firebase__firebase_get_environment",
      "mcp__firebase__firebase_get_project",
      "mcp__firebase__firebase_list_projects",
      "mcp__firebase__firebase_list_apps",
      "mcp__firebase__firebase_get_sdk_config",
      "mcp__firebase__firebase_get_security_rules",
      "mcp__firebase__firebase_validate_security_rules",
      "mcp__firebase__firebase_read_resources",
      "mcp__firebase__firebase_deploy_status",
      "mcp__firebase__firestore_get_document",
      "mcp__firebase__firestore_list_documents",
      "mcp__firebase__firestore_list_collections",
      "mcp__firebase__firestore_query_collection",
      "mcp__firebase__firestore_run_aggregation_query",
      "mcp__firebase__firestore_get_database",
      "mcp__firebase__firestore_list_databases",
      "mcp__firebase__firestore_get_index",
      "mcp__firebase__firestore_list_indexes",
      "mcp__firebase__storage_get_object_download_url"
    ],
    "ask": [
      "mcp__firebase"
    ],
    "deny": [
      "mcp__firebase__firebase_deploy",
      "mcp__firebase__firebase_create_project",
      "mcp__firebase__firebase_logout",
      "mcp__firebase__firebase_update_environment",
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
      "Bash(npm run deploy*)"
    ]
  }
}
```

Como funciona: leituras no staging sem pergunta; qualquer outra ferramenta do servidor (escritas como `firestore_add_document` e `firestore_update_document`) cai na regra `ask` e pergunta; exclusões, deploy, troca de projeto e mudança de usuários ficam **negados**. `firebase deploy` pelo terminal fica negado ao agente: o deploy de staging é do GitHub Actions e o de produção só depois da sua aprovação no ambiente `production`. As regras `deny` têm precedência sobre `allow` e `ask`. `auth_get_users` (lê dados de usuários) não está no `allow` de propósito: fica em `ask`; no staging só há dados fictícios, mas prefiro a pergunta.

Ponto a confirmar: `Bash(npx *)` já é negado hoje e o `.mcp.json` abaixo usa `npx`. **A confirmar** se a negação do Bash também bloqueia o lançamento do servidor MCP pelo Claude Code (acredito que não, mas não verifiquei). Se bloquear, uma alternativa é chamar o binário local depois que o `firebase-tools` estiver instalado.

### 3.3 `.mcp.json` (servidor oficial do Firebase, só staging)

Modelo baseado na [doc do servidor MCP](https://firebase.google.com/docs/cli/mcp-server) (16/12/2026), que mostra `npx -y firebase-tools@latest mcp`, `--only "auth,firestore,storage"` e `--dir <pasta com firebase.json>`. Fixei a versão em vez de `@latest`, para ninguém receber uma versão nova sem aprovação:

```json
{
  "mcpServers": {
    "firebase": {
      "command": "npx",
      "args": [
        "-y",
        "firebase-tools@15.40.0",
        "mcp",
        "--dir",
        ".",
        "--only",
        "auth,firestore,storage"
      ]
    }
  }
}
```

Como garantir "só staging":
- O servidor usa as credenciais do `firebase login` ([doc](https://firebase.google.com/docs/cli/mcp-server), 16/12/2026), e a doc não traz um parâmetro para fixar o projeto. Proposta: o `firebase.json`/`.firebaserc` do repositório terá só o alias de staging como projeto padrão (o ID real, `<ID-DO-PROJETO-STAGING>`, vem do guia de criação dos projetos, que ainda não existe), e o `firebase_update_environment` (que troca de projeto) fica **negado** acima. Se isso basta para impedir acesso à produção: **a confirmar** na issue que configurar o MCP.
- Cuidado extra: a conta usada no login pode ter acesso à produção também. Sugestão a decidir: uma conta Google separada, só com acesso ao staging, para o agente (item 10 do quadro).

## 4. Quadro-resumo: responda "aprovo" ou "não"

| # | Item | Decisão pedida | Risco |
|---|---|---|---|
| 1 | `firebase` 13.5.1 (produção) | Aprovo instalar com imports modulares e carregamento só nas rotas do morador? | Médio: pacote grande se mal usado; chave pública por desenho, protegida por regras e App Check |
| 2 | `firebase-tools` 15.40.0 (dev, versão exata) | Aprovo instalar como devDependency? | Médio: árvore grande de dependências; baixa JARs do emulador; deploy negado ao agente |
| 3 | `@firebase/rules-unit-testing` 6.0.0 (dev; peer com `firebase` a confirmar) | Aprovo instalar, depois de eu confirmar o peer com `firebase`? | Baixo: só testes |
| 4 | Biblioteca de QR code: `uqr` (plano B `qrcode-generator`) | Aprovo `uqr`, depois de eu confirmar licença, última versão e tamanho? | Baixo: 0 dependências, mas versão 0.x |
| 5 | Java 21 (emulador) | (a) Autoriza consultar `jdk.java.net` (host fora da lista) para confirmar a fonte oficial? (b) Depois, autoriza baixar e instalar em `~/.local/` sem `sudo`? | Baixo a médio: arquivo grande; compatibilidade com macOS 12 a confirmar |
| 6 | Rede do sandbox: hosts do download do emulador e do MCP | Autoriza descobrir pelo bloqueio real e trazer os hosts um a um para você aprovar? | Médio: liberar host errado amplia a rede do agente |
| 7 | Permissões do MCP (`allow`/`ask`/`deny` da seção 3.2) | Aprova o texto para você aplicar no `.claude/settings.json`? | Médio: a classificação leitura/escrita é inferência; revisar ao listar as ferramentas |
| 8 | `firebase deploy`, `login` e `use` negados ao agente | Aprova (deploy só pelo GitHub Actions e por você)? | Baixo |
| 9 | `.mcp.json` fixado em `firebase-tools@15.40.0`, `--only auth,firestore,storage`, só staging | Aprova o texto para você criar o arquivo? | Médio: "só staging" depende do `.firebaserc` e da conta; a confirmar |
| 10 | Conta Google separada, só com acesso ao staging, para o login do MCP | Aprova essa conta separada? | Baixo; reduz o risco de tocar produção |

Depois das respostas, as instalações e as configurações viram issues próprias da Onda 1, cada uma com plano aprovado por você antes de começar.
