# Guia: Workload Identity Federation (GitHub Actions publica regras e índices sem chave)

**Para:** a responsável pela associação · **Issue:** AB-074 (#143) · **Quem faz:** o Claude escreve, você executa no Google Cloud.

Este guia ensina a criar, **nos dois projetos Firebase** (staging e produção), a ligação que deixa o GitHub Actions deste repositório (`aline-volpatto/associacao-bosque-da-mata`) publicar **regras do Firestore, regras do Storage e índices do Firestore** **sem nenhuma senha ou chave guardada no GitHub**.

Como funciona, em uma frase: a cada execução, o GitHub entrega ao Google um "crachá" temporário que diz de qual repositório e de qual branch ele veio; o Google só aceita se bater com a regra que você vai cadastrar aqui, e então empresta, por alguns minutos, as permissões de uma **conta de serviço** pequena. Isso se chama **Workload Identity Federation (WIF)**. Não existe arquivo `.json` de chave em nenhum momento.

> **Escopo desta etapa:** o guia. O workflow `.github/workflows/regras-staging.yml` já existe e lê as três variáveis do staging (Parte 3). **Enquanto o projeto estiver no Spark (decisão da responsável), ele publica só `firestore:rules` e `firestore:indexes`**: onde este guia fala de regras do Storage, isso só vale depois do Blaze.
>
> **Produção:** a `main` está congelada até **29/12/2026** e só recebe PR feito por você. Faça a parte de produção deste guia **depois** de a de staging funcionar, e só use a produção quando chegar a hora.

## Como ler este guia

Cada afirmação tem o link da fonte oficial e a **data da consulta** (todas em **24/12/2026**). O que não foi possível confirmar na documentação aberta está marcado **"a confirmar"**: nesses pontos, siga o que a tela ou a mensagem de erro mostrar e **me conte o que viu**, em vez de adivinhar.

> **Nota sobre as fontes:** as páginas do Google Cloud sobre WIF e `gcloud` redirecionam (301) para `docs.cloud.google.com`, que **não está na lista de hosts autorizados** para a pesquisa. Por isso essas páginas **não foram abertas**; usei só o resumo que a busca restrita a `cloud.google.com` devolveu. Os **nomes de flags do `gcloud`** abaixo seguem esse resumo e o padrão da ferramenta; antes de rodar cada comando, o `--help` dele é a conferência (indicado nos passos). O nome exato de botões do console: **a confirmar**.

## Antes de começar

- Os dois projetos prontos (guia `docs/firebase/GUIA-PROJETOS.md`, issue AB-068), com o **ID** de cada um à mão. Neste guia: `ID_STAGING` e `ID_PRODUCAO`.
- Você como **Owner** dos dois projetos (basta para criar tudo aqui; a necessidade exata de papel para criar pool e provider: **a confirmar**).
- Uns 30 minutos por projeto.
- Os valores fixos deste repositório (já consultados, não precisa mudar):

| Item | Valor |
|---|---|
| Repositório | `aline-volpatto/associacao-bosque-da-mata` |
| ID numérico do repositório | `1483829744` (consultado com `gh api` em 24/12/2026) |
| ID numérico do dono | `264491083` |
| Emissor do GitHub (issuer) | `https://token.actions.githubusercontent.com` |

O ID numérico serve de **trava extra**: se alguém apagar o repositório e criar outro com o mesmo nome, o número será diferente e o Google recusa.

## Nomes que vamos usar (sugestão; pode manter)

| O que | Staging | Produção |
|---|---|---|
| Pool de identidades | `github-actions` | `github-actions` |
| Provider | `github` | `github` |
| Conta de serviço | `firebase-deploy` | `firebase-deploy` |
| Branch aceita | `refs/heads/staging` | `refs/heads/main` |

Cada projeto tem o **seu próprio** pool, provider e conta de serviço. Assim, um problema no staging nunca dá acesso à produção. Uma conta de serviço por ambiente é o que a issue pede.

## O jeito mais fácil: Cloud Shell

Todos os comandos abaixo rodam no **Cloud Shell**, um terminal que abre dentro do navegador, já com o `gcloud` instalado e com o login feito. Nada é instalado no seu computador.

1. Abra o [Google Cloud Console](https://console.cloud.google.com/) com a conta dona dos projetos.
2. Clique no ícone de terminal **Ativar o Cloud Shell** (canto superior direito). A forma exata do botão: **a confirmar**.
3. Em cada parte, comece digitando o comando que **escolhe o projeto** (fica no início de cada parte).

Os pedaços em MAIÚSCULAS (`ID_STAGING`, `NUMERO_DO_PROJETO`) você troca pelo valor real. Copie e cole **um comando por vez** e leia o que ele responde. Se um comando perguntar se quer ativar uma API, responda `y`.

Dica de segurança: nada deste guia pede senha, token ou chave. **Se algum passo pedir um arquivo `.json` de chave, pare e me avise.**

---

## Parte 1: staging

### 1.1 Escolher o projeto e anotar o número dele

```bash
gcloud config set project ID_STAGING
gcloud projects describe ID_STAGING --format="value(projectNumber)"
```

O segundo comando mostra o **número do projeto** (só dígitos). Anote como `NUMERO_STAGING`. Não é o mesmo que o ID.

### 1.2 Ligar as APIs necessárias

```bash
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com
```

- `iamcredentials` e `sts` (Security Token Service) são as que trocam o crachá do GitHub por permissão do Google; `iam` gerencia contas de serviço e pools. **A lista exata exigida pela documentação: a confirmar** (a página não foi aberta). Ligar essas quatro não gera custo por si só (**a confirmar** na página de preços do Google Cloud).

### 1.3 Criar a conta de serviço de deploy

```bash
gcloud iam service-accounts create firebase-deploy --display-name="Deploy de regras e indices (GitHub Actions)"
```

O e-mail dela fica **`firebase-deploy@ID_STAGING.iam.gserviceaccount.com`**. Anote.

> **Não crie chave para ela.** Nem pelo console (aba "Chaves"), nem por comando. Nunca.

### 1.4 Dar a ela só o necessário (menor privilégio)

Para publicar **regras do Firestore, regras do Storage e índices**, a proposta é **dois papéis**, nada de Editor ou Owner:

| Papel | Para quê | Fonte |
|---|---|---|
| `roles/firebaserules.admin` | criar e publicar (release) conjuntos de regras, do Firestore e do Storage | [Papéis do Firebase Security Rules](https://docs.cloud.google.com/iam/docs/roles-permissions/firebaserules) (apareceu na busca restrita; página não aberta), consultado em 24/12/2026 |
| `roles/datastore.indexAdmin` | "acesso total para gerenciar definições de índice" (permissões `datastore.schemas.*`, que antes se chamavam `datastore.indexes.*`) | [IAM do Firestore](https://firebase.google.com/docs/firestore/security/iam), consultado em 24/12/2026 |

```bash
gcloud projects add-iam-policy-binding ID_STAGING \
  --member="serviceAccount:firebase-deploy@ID_STAGING.iam.gserviceaccount.com" \
  --role="roles/firebaserules.admin"

gcloud projects add-iam-policy-binding ID_STAGING \
  --member="serviceAccount:firebase-deploy@ID_STAGING.iam.gserviceaccount.com" \
  --role="roles/datastore.indexAdmin"
```

**O que NÃO está confirmado (a confirmar):**

- Se esses **dois papéis bastam** para o `firebase deploy` completo. A documentação do Firebase sobre [gerenciar e publicar regras](https://firebase.google.com/docs/rules/manage-deploy) e a de [papéis por produto](https://firebase.google.com/docs/projects/iam/roles-predefined-product) (ambas consultadas em 24/12/2026) **não listam** os papéis necessários para o deploy pela CLI; a segunda só diz que, para publicar regras, se pode criar um papel personalizado com as permissões `firebaserules.*`, e que para implantar pela CLI o membro também precisa do papel `roles/serviceusage.apiKeysViewer` (isso aparece no contexto do Hosting).
- Se o deploy do **Storage** exige algo a mais. A busca não achou os papéis para regras do Storage.
- **Como descobrir sem adivinhar:** na primeira execução do workflow, se faltar permissão, o erro do `firebase deploy` vai dizer **qual permissão** faltou. Me mande a mensagem; o Claude indica o papel mínimo que a cobre, e você o acrescenta com o mesmo comando acima (trocando `--role`). **Não troque por Editor/Owner "para resolver".**
- **Não mexa** no papel `roles/firebaserules.system` nem na conta `service-NUMERO@firebase-rules.iam.gserviceaccount.com`: é a conta interna que faz as regras funcionarem; se o papel dela sair, "your security rules will deny all requests" ([IAM do Firestore](https://firebase.google.com/docs/firestore/security/iam), 24/12/2026).

### 1.5 Criar o pool de identidades

```bash
gcloud iam workload-identity-pools create github-actions \
  --project="ID_STAGING" \
  --location="global" \
  --display-name="GitHub Actions"
```

Conferência de flags: `gcloud iam workload-identity-pools create --help`. Pela interface web o caminho seria **IAM e administrador > Federação de identidade da carga de trabalho (Workload Identity Federation)**; os nomes dos botões: **a confirmar**.

### 1.6 Criar o provider do GitHub (aqui está a trava de segurança)

```bash
gcloud iam workload-identity-pools providers create-oidc github \
  --project="ID_STAGING" \
  --location="global" \
  --workload-identity-pool="github-actions" \
  --display-name="GitHub" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.repository_id=assertion.repository_id,attribute.ref=assertion.ref" \
  --attribute-condition="assertion.repository_id=='1483829744' && assertion.repository=='aline-volpatto/associacao-bosque-da-mata' && assertion.ref=='refs/heads/staging'"
```

O que cada pedaço faz:

- `--issuer-uri`: de onde vêm os crachás. O emissor do GitHub é `https://token.actions.githubusercontent.com` ([OIDC no Google Cloud, GitHub Docs](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-google-cloud-platform), consultado em 24/12/2026). O guia do Google mostra esse emissor com uma barra no final (`.../`); **qual das duas formas vale: a confirmar** (se o comando recusar, tente a outra).
- `--attribute-mapping`: copia dados do crachá para campos que o Google entende. **Todo campo usado na condição precisa estar mapeado** (resumo da documentação do Google, via busca).
- `--attribute-condition`: **a regra que decide quem entra**. Aqui: só aceita crachás do repositório com aquele ID e nome **e** da branch `staging`. Qualquer outro repositório do mundo, ou outra branch, é recusado. A documentação do GitHub diz que se deve ter "pelo menos uma condição" para que repositórios não confiáveis não consigam pedir tokens, e o guia do Google lembra que o emissor do GitHub é **o mesmo para todas as organizações**, por isso a condição é obrigatória na prática.
- Os campos do crachá (`repository`, `repository_id`, `ref`) estão descritos em [Referência de OIDC, GitHub Docs](https://docs.github.com/en/actions/reference/security/oidc), consultado em 24/12/2026. Atenção: `ref` é a **branch que disparou** a execução, no formato `refs/heads/staging`. **Execuções de PR** têm `ref` diferente (`refs/pull/...`) e serão **recusadas**: é proposital, o PR não publica nada.
- Limite: a condição pode ter até 4096 caracteres (resumo do Google); a nossa é bem menor.

> **Por que não usar `sub`?** O formato do `sub` do GitHub muda conforme o repositório (repositórios criados depois de 15/07/2026 ou que optaram usam um formato "imutável" com IDs numéricos: `repo:DONO@ID/REPO@ID:ref:...`, [GitHub Docs](https://docs.github.com/en/actions/reference/security/oidc), 24/12/2026). Condições sobre `repository`, `repository_id` e `ref` não dependem desse formato.

### 1.7 Deixar o GitHub "vestir" a conta de serviço

Este é o passo que liga o crachá à conta de serviço (papel `roles/iam.workloadIdentityUser`, o que a documentação do GitHub exige: "o service account precisa ter o papel `roles/iam.workloadIdentityUser`", [GitHub Docs](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-google-cloud-platform), 24/12/2026).

```bash
gcloud iam service-accounts add-iam-policy-binding \
  firebase-deploy@ID_STAGING.iam.gserviceaccount.com \
  --project="ID_STAGING" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/NUMERO_STAGING/locations/global/workloadIdentityPools/github-actions/attribute.repository/aline-volpatto/associacao-bosque-da-mata"
```

- O `--member` usa o **número** do projeto (1.1), não o ID.
- Aqui entra a **segunda trava**: só identidades cujo `attribute.repository` é este repositório podem usar a conta (formato do `principalSet` conforme o resumo do guia do Google; escrita exata: **a confirmar** com `gcloud iam service-accounts add-iam-policy-binding --help`).
- Isto é **só** `workloadIdentityUser`. **Não** dê `roles/iam.serviceAccountTokenCreator` nem `serviceAccountUser`: não são necessários para este fluxo (**a confirmar** na documentação do Google; se o erro pedir, me avise antes de conceder).

### 1.8 Anotar os dois valores que o workflow usará

```bash
gcloud iam workload-identity-pools providers describe github \
  --project="ID_STAGING" \
  --location="global" \
  --workload-identity-pool="github-actions" \
  --format="value(name)"
```

Deve imprimir algo como:

`projects/NUMERO_STAGING/locations/global/workloadIdentityPools/github-actions/providers/github`

Esse é o **caminho do provider** (o formato bate com o exemplo da documentação do GitHub: `projects/.../locations/global/workloadIdentityPools/.../providers/...`). Junto com o e-mail da conta de serviço (1.3), são os dois valores do staging.

---

## Parte 2: produção (depois do staging funcionar)

Repita **toda a Parte 1**, trocando:

- `ID_STAGING` por `ID_PRODUCAO` e `NUMERO_STAGING` por `NUMERO_PRODUCAO` (projeto de produção, **outro pool, outra conta de serviço**).
- Na condição do provider (1.6), troque `refs/heads/staging` por **`refs/heads/main`**.

**Atenção:** com isso, qualquer execução na `main` poderá publicar regras na produção. Como a `main` só recebe PR seu, é você quem decide. Se preferir uma trava a mais (exigir sua aprovação a cada publicação em produção), dá para usar um **Environment** do GitHub com revisores obrigatórios; isso mexe no workflow e fica como pergunta para depois ([Variáveis, GitHub Docs](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables) cita ambientes; regras de proteção: **a confirmar**).

---

## Parte 3: variáveis no GitHub (não são segredo)

Os valores abaixo **não são segredo**: são IDs e nomes, sem poder nenhum sem a regra do provider. Por isso guardamos como **variáveis** do repositório, **não** como segredos. **Não existe nenhum secret neste fluxo e nenhuma chave `.json`.**

Caminho ([Variáveis, GitHub Docs](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables), consultado em 24/12/2026): no repositório, **Settings > Secrets and variables > Actions > aba Variables > New repository variable**, preencher **Name** e **Value** e clicar em **Add variable**. (Se não achar **Settings**, use o menu **More**.)

Nomes propostos (o workflow depois vai ler com `vars.NOME`):

| Nome da variável | Valor |
|---|---|
| `FIREBASE_PROJECT_STAGING` | `ID_STAGING` |
| `WIF_PROVIDER_STAGING` | caminho do provider do staging (1.8) |
| `WIF_SERVICE_ACCOUNT_STAGING` | `firebase-deploy@ID_STAGING.iam.gserviceaccount.com` |
| `FIREBASE_PROJECT_PRODUCAO` | `ID_PRODUCAO` (só quando chegar a hora) |
| `WIF_PROVIDER_PRODUCAO` | caminho do provider da produção |
| `WIF_SERVICE_ACCOUNT_PRODUCAO` | `firebase-deploy@ID_PRODUCAO.iam.gserviceaccount.com` |

Se uma variável não existir, o valor lido é **vazio** (GitHub Docs, mesma página). Por isso o workflow vai ser escrito para **falhar com mensagem clara** quando faltar uma (critério de aceite da issue).

Para quem for escrever o workflow (não é desta etapa): o job precisa da permissão `id-token: write`, que "não dá acesso de escrita a nenhum recurso; só permite pedir e usar o token OIDC" ([GitHub Docs](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-google-cloud-platform), 24/12/2026). A autenticação usa a ação `google-github-actions/auth` com `workload_identity_provider` e `service_account`, e o Firebase CLI **usa as credenciais padrão do ambiente (Application Default Credentials) quando existirem**, que é o método recomendado para CI ([Firebase CLI](https://firebase.google.com/docs/cli), 24/12/2026). Os comandos de publicação são `firebase deploy --only firestore:rules`, `firebase deploy --only storage` ([Gerenciar regras](https://firebase.google.com/docs/rules/manage-deploy), 24/12/2026) e, para os índices, `--only firestore:indexes` (**a confirmar**: a página consultada não cobre índices). O projeto se escolhe com `--project` (Firebase CLI, 24/12/2026). Não use `FIREBASE_TOKEN` (`firebase login:ci`): a documentação diz que é menos seguro e **não recomendado**.

---

## Como verificar

Sem o workflow ainda, a verificação é **estática** (conferir o que foi criado). No Cloud Shell, com o projeto escolhido:

```bash
# 1. O provider existe e a condição está como esperado
gcloud iam workload-identity-pools providers describe github \
  --project="ID_STAGING" --location="global" --workload-identity-pool="github-actions"

# 2. A conta de serviço tem só os papéis combinados
gcloud projects get-iam-policy ID_STAGING \
  --flatten="bindings[].members" \
  --filter="bindings.members:firebase-deploy@ID_STAGING.iam.gserviceaccount.com" \
  --format="table(bindings.role)"

# 3. Quem pode "vestir" a conta de serviço
gcloud iam service-accounts get-iam-policy firebase-deploy@ID_STAGING.iam.gserviceaccount.com

# 4. Nenhuma chave foi criada (deve listar só chaves do tipo SYSTEM_MANAGED)
gcloud iam service-accounts keys list --iam-account=firebase-deploy@ID_STAGING.iam.gserviceaccount.com
```

Confira que:

- no (1), a `attributeCondition` mostra o seu repositório, o ID `1483829744` e a branch certa;
- no (2), aparecem **só** `roles/firebaserules.admin` e `roles/datastore.indexAdmin` (e os que eu pedir depois, se faltar permissão);
- no (3), há **um** membro `principalSet://...attribute.repository/aline-volpatto/associacao-bosque-da-mata` com `roles/iam.workloadIdentityUser`;
- no (4), **não** há chave do tipo `USER_MANAGED`.

Ainda **a confirmar** (nomes e formato exatos de saída): rode `--help` de cada comando se algum recusar uma flag.

**A prova de verdade** (autenticar de fato e publicar) só acontece quando o workflow existir. Aí o teste será: mergear algo na `staging` e ver o job verde; e um teste de recusa, por exemplo uma execução em outra branch, que deve **falhar** ao autenticar. Isso ainda **não foi feito**.

## Como desfazer

Tudo é reversível e **não apaga nenhum dado** do Firebase. No Cloud Shell, por projeto:

```bash
# 1. Cortar o acesso (o mais importante): remover quem pode vestir a conta
gcloud iam service-accounts remove-iam-policy-binding \
  firebase-deploy@ID_STAGING.iam.gserviceaccount.com \
  --project="ID_STAGING" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/NUMERO_STAGING/locations/global/workloadIdentityPools/github-actions/attribute.repository/aline-volpatto/associacao-bosque-da-mata"

# 2. Apagar o provider e o pool
gcloud iam workload-identity-pools providers delete github \
  --project="ID_STAGING" --location="global" --workload-identity-pool="github-actions"
gcloud iam workload-identity-pools delete github-actions \
  --project="ID_STAGING" --location="global"

# 3. Tirar os papéis e apagar a conta de serviço
gcloud projects remove-iam-policy-binding ID_STAGING \
  --member="serviceAccount:firebase-deploy@ID_STAGING.iam.gserviceaccount.com" --role="roles/firebaserules.admin"
gcloud projects remove-iam-policy-binding ID_STAGING \
  --member="serviceAccount:firebase-deploy@ID_STAGING.iam.gserviceaccount.com" --role="roles/datastore.indexAdmin"
gcloud iam service-accounts delete firebase-deploy@ID_STAGING.iam.gserviceaccount.com --project="ID_STAGING"
```

- Só o passo 1 já impede qualquer publicação. Os passos 2 e 3 limpam o resto.
- Pools e providers apagados podem ficar um tempo em estado "apagado" antes de sumir de vez, e o mesmo nome pode não poder ser reutilizado logo: **a confirmar**. Se precisar recriar, use outro nome (por exemplo `github-actions-2`).
- No GitHub: apague as variáveis em **Settings > Secrets and variables > Actions > Variables**.
- **Emergência** (suspeita de uso indevido): faça só o passo 1 e me avise.

## O que NÃO fazer

- **Não crie nem baixe chave JSON** de conta de serviço, e não cole nada disso no GitHub. A [documentação do Firebase](https://firebase.google.com/docs/cli) trata ADC como o método recomendado para CI.
- **Não use `FIREBASE_TOKEN`** (`firebase login:ci`).
- **Não dê Editor, Owner nem `Firebase Admin`** à conta de serviço "para funcionar".
- **Não deixe o provider sem `--attribute-condition`**: sem ela, qualquer repositório do GitHub conseguiria pedir acesso.
- **Não use `*` nem só o nome do dono** na condição (`repository_owner` sozinho liberaria todos os repositórios dele).
- **Não reaproveite o pool/conta do staging na produção**: um por projeto.
- **Não ative produção antes de 29/12/2026**, nem faça push na `main`.
- **Não compartilhe** senhas, códigos nem arquivos `.json`. Eu só preciso dos IDs e dos caminhos abaixo.

## Checklist final

**Staging**
- [ ] APIs ligadas (1.2)
- [ ] Conta de serviço `firebase-deploy` criada, **sem chave** (1.3)
- [ ] Papéis `firebaserules.admin` e `datastore.indexAdmin` concedidos (1.4)
- [ ] Pool `github-actions` e provider `github` criados, com a condição do repositório e da branch `staging` (1.5, 1.6)
- [ ] Binding `workloadIdentityUser` feito (1.7)
- [ ] Caminho do provider anotado (1.8)
- [ ] Verificações 1 a 4 conferidas
- [ ] Variáveis `FIREBASE_PROJECT_STAGING`, `WIF_PROVIDER_STAGING` e `WIF_SERVICE_ACCOUNT_STAGING` criadas no GitHub

**Produção** (só depois do staging funcionar)
- [ ] Parte 2 feita no projeto de produção, condição com `refs/heads/main`
- [ ] Verificações conferidas
- [ ] Variáveis `*_PRODUCAO` criadas

## O que me enviar de volta

1. **ID do projeto de staging** e **número do projeto** de staging
2. **Caminho do provider** de staging (1.8) e o **e-mail da conta de serviço**
3. O mesmo para a **produção**, quando fizer
4. Qualquer comando que **recusou uma flag** ou tela que **não bateu** (descreva em palavras, com o texto do erro)
5. Confirmação de que as variáveis foram criadas

**Nunca envie** chaves, tokens, senhas ou arquivos `.json`.

## Resumo do que ficou "a confirmar"

- Documentação do Google Cloud (WIF, `gcloud`) não aberta (host não autorizado): nomes exatos das flags e do formato do `principalSet`, conferir com `--help`.
- Barra final no `--issuer-uri`.
- Lista exata de APIs e papel necessário para criar pool e provider.
- Se `firebaserules.admin` + `datastore.indexAdmin` bastam para o deploy completo (inclusive Storage); papéis extras só se o erro indicar.
- Comando de índices `--only firestore:indexes`.
- Se `serviceAccountTokenCreator`/`serviceAccountUser` são desnecessários (esperado que sim).
- Prazo e regras de reuso de nome após apagar pool/provider.
- Environment do GitHub com aprovação para a produção (decisão futura).
- Nomes exatos de botões do Cloud Shell e do console.
