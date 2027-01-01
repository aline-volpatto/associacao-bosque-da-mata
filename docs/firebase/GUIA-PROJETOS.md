# Guia: criar os projetos Firebase, o plano Blaze e os alertas de orçamento

**Para:** a responsável pela associação · **Issue:** AB-068 (#137) · **Quem faz:** o Claude escreve, você executa.

Este guia leva você, passo a passo, a criar os **dois projetos Firebase** (um de testes, o *staging*, e um de verdade, a *produção*), ligar só o que a Entrega 2 precisa e criar os **alertas de custo**. O objetivo é **custo zero**: tudo deve caber nas cotas gratuitas, e os alertas existem para avisar se isso mudar.

Os projetos começam na **sua conta Google**. A troca para a conta da associação é outra tarefa (AB-109), então não se preocupe com isso agora.

> **Antes de testar o login:** o login só funciona em **domínios autorizados** (veja a Parte 7). Teste sempre no endereço da branch `staging` (`staging--associacao-moradores-bosque.netlify.app`), **nunca nas prévias dos PRs** (`deploy-preview-N--...`). As prévias servem só para ver o visual.

## Como ler este guia

Cada afirmação sobre o Firebase tem o link da documentação oficial e a **data da consulta** (todas em **16/12/2026**). Onde não foi possível confirmar algo na documentação oficial, está escrito **"a confirmar"**: nesses pontos, siga o que a tela mostrar e **me avise o que viu**, em vez de adivinhar. A documentação oficial descreve poucos botões, então não prometo o nome exato de cada um.

## Antes de começar

- Uma conta Google sua (a que vai ser dona dos projetos por enquanto).
- Um **cartão de crédito** para o plano Blaze. A conta de cobrança exige uma forma de pagamento ([Planos de preço do Firebase](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans), consultado em 16/12/2026). Com o uso previsto, a cobrança esperada é zero, mas o cartão é obrigatório.
- Uns 30 a 40 minutos. Faça com calma e leia antes a parte "O que NÃO fazer".

## Nomes sugeridos

| Para que serve | Nome do projeto (sugerido) | ID do projeto (sugerido) |
|---|---|---|
| Testes (staging) | `Bosque da Mata - Staging` | `associacao-bmbf-staging` |
| Uso real (produção) | `Bosque da Mata` | `associacao-bmbf` |

- O Firebase cria um **ID único** a partir do nome. Você pode editar o ID na criação, mas **depois não dá mais para mudar** ([Configurar um projeto web](https://firebase.google.com/docs/web/setup), consultado em 16/12/2026).
- O ID precisa ser único no mundo todo. Se `associacao-bmbf-staging` já existir, aceite o que o Firebase sugerir e **me conte qual ficou**. As regras exatas do ID (tamanho, caracteres): **a confirmar**.

## Quem precisa de acesso

| Quem | O que precisa | Como |
|---|---|---|
| **Você** | Dona do projeto (papel **Owner**) nos dois projetos e administradora da conta de cobrança | Em geral é automático para quem cria o projeto (**a confirmar** na tela) |
| **Claude / agentes** | **Nenhum acesso à sua conta.** O deploy será configurado em outra tarefa (Workload Identity Federation), sem senha e sem chave | Nada a fazer agora |
| **Outras pessoas da associação** | Só quando houver necessidade e com aprovação sua | Console do Firebase, **Configurações > Usuários e permissões**. Os papéis básicos são Owner, Editor e Viewer, e só um Owner (ou quem tiver a permissão `resourcemanager.projects.setIamPolicy`) gerencia papéis ([Visão geral do IAM](https://firebase.google.com/docs/projects/iam/overview), consultado em 16/12/2026) |

Regra prática: dê o **menor acesso possível** (Viewer, se a pessoa só precisa olhar).

## Parte 1: criar o projeto (repita para os dois)

Faça primeiro o **staging**, depois a **produção**, com os nomes da tabela acima.

1. Entre no [console do Firebase](https://console.firebase.google.com/) com a sua conta Google.
2. Clique para **criar um novo projeto**.
3. Digite o **nome** do projeto. O Firebase mostra o ID gerado; se quiser, edite o ID agora (depois não muda).
4. Se aparecerem os termos do Firebase, leia e aceite.
5. Se perguntar sobre **assistência de IA (Gemini in Firebase)**, é opcional. **Sugestão: deixe desligado** (fora do escopo).
6. Se perguntar sobre o **Google Analytics**, é opcional e pode ser ligado depois. **Sugestão: deixe desligado** (fora do escopo).
7. Clique para **criar o projeto** e espere abrir a página inicial (Visão geral).

Fonte dos passos 2 a 7: [Configurar um projeto web](https://firebase.google.com/docs/web/setup), consultado em 16/12/2026. Gemini e Analytics aparecem como opcionais nessa página; a sugestão de deixá-los desligados é decisão de escopo, não regra do Firebase.

## Parte 2: ligar o plano Blaze (nos dois projetos)

O Cloud Storage for Firebase **exige** o plano Blaze ([Primeiros passos com o Storage na web](https://firebase.google.com/docs/storage/web/start), consultado em 16/12/2026). Por isso faça o Blaze **antes** da Parte 5.

1. No projeto, procure a opção de **fazer upgrade do plano** (o aviso ou o plano "Spark" mostrado no console). **A tela exata: a confirmar.** A documentação oficial só diz que o upgrade é feito no console e que equivale a vincular uma conta de cobrança (Cloud Billing) ao projeto.
2. Escolha o plano **Blaze (pague conforme o uso)**.
3. Crie ou escolha uma **conta de cobrança** e informe a forma de pagamento.
4. Pode usar a **mesma conta de cobrança** nos dois projetos; os alertas da Parte 6 são separados por projeto.

O que isso significa na prática ([Planos de preço](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) e [Preços do Firebase](https://firebase.google.com/pricing), consultados em 16/12/2026):

- Os dois planos têm **cotas sem custo**. No Blaze, você só paga pelo que passar da cota.
- Os alertas de orçamento **não limitam o gasto** ("budget alerts do not cap your usage or charges"). Eles só **avisam**.
- Cotas sem custo que importam para nós (Blaze):
  - **Firestore (edição Standard):** 1 GiB armazenado, 10 GiB de saída de rede por mês, 20 mil gravações, 50 mil leituras e 20 mil exclusões por dia.
  - **Cloud Storage (buckets `*.firebasestorage.app`):** 5 GB armazenados, 100 GB de download por mês, 5 mil operações de upload e 50 mil de download por mês. **Só nas regiões `us-central1`, `us-east1` e `us-west1`.**
  - Os números podem mudar: confira na página de preços antes de contar com eles.

## Parte 3: ligar o Authentication (e-mail e senha)

Nos dois projetos:

1. No console, vá em **Security > Authentication** e comece a configuração, se aparecer um botão para isso (o botão exato: **a confirmar**).
2. Na aba **Método de login (Sign-in method)**, ligue o provedor **E-mail/senha (Email/password)**.
3. Clique em **Salvar**.
4. **Não ligue nenhum outro provedor** (Google, telefone, anônimo etc.).

Fonte: [Autenticação por senha na web](https://firebase.google.com/docs/auth/web/password-auth), consultado em 16/12/2026.

## Parte 4: criar o Firestore em `southamerica-east1`

Nos dois projetos:

1. No console, vá em **Databases & Storage > Firestore**.
2. Clique em **Create database** (Criar banco de dados).
3. Na **localização**, escolha **`southamerica-east1` (São Paulo)**. Essa região consta na lista de locais regionais da América do Sul ([Locais do Firestore](https://firebase.google.com/docs/firestore/locations), consultado em 16/12/2026).
4. **ATENÇÃO: a localização é permanente.** Depois que o banco é criado, "you cannot change its location setting" (mesma página, 16/12/2026). Confira duas vezes antes de continuar.
5. Nas regras de segurança, escolha **modo de produção (Production mode)**, que **nega todas as leituras e gravações** de aplicativos e sites. **Não** escolha o modo de teste, que "permite que qualquer pessoa leia e sobrescreva seus dados" ([Guia rápido do Firestore](https://firebase.google.com/docs/firestore/quickstart), consultado em 16/12/2026). As regras de verdade serão escritas e testadas em outra tarefa.
6. Clique em **Create**.

- **Edição (Standard ou Enterprise):** a documentação consultada não descreve uma escolha de edição no console. Se a tela perguntar, **escolha Standard** e me avise: **a confirmar**.
- **ID do banco:** se a tela pedir, mantenha **`(default)`**. A documentação consultada não descreve essa escolha: **a confirmar**.

## Parte 5: criar o Cloud Storage na região dos EUA

Nos dois projetos (o Blaze já precisa estar ligado):

1. No console, vá em **Storage** e clique para **começar (Get started)**.
2. Na **localização do bucket padrão**, escolha uma destas três regiões dos EUA: **`US-CENTRAL1`**, **`US-EAST1`** ou **`US-WEST1`**. Sugestão: `US-EAST1`. A escolha entre as três é sua; eu só preciso saber qual.
3. Nas regras de segurança, aceite as iniciais que o console oferecer e **não as altere**; as regras reais virão em outra tarefa.
4. Conclua.

Por que EUA: só os buckets em `us-central1`, `us-east1` e `us-west1` têm a cota sem custo ("Always Free"); os de **qualquer outra região** são cobrados pelos preços do Google Cloud Storage ([Primeiros passos com o Storage na web](https://firebase.google.com/docs/storage/web/start) e [Preços do Firebase](https://firebase.google.com/pricing), consultados em 16/12/2026). Isso confirma o que está no planejamento.

- Se a lista do console não mostrar nenhuma das três regiões, **pare e me avise**.
- **Dá para mudar a região depois?** A documentação consultada **não diz**. Trate como **permanente** e confira antes de concluir: **a confirmar**.
- Usar regiões diferentes para Firestore e Storage já está previsto no planejamento. A documentação consultada não trata dessa combinação: **a confirmar**.

## Parte 6: alertas de orçamento (Cloud Billing)

Os alertas ficam no **Google Cloud (Cloud Billing)**, não no console do Firebase. Crie **um orçamento para cada projeto**.

| Projeto | Valor do orçamento | Avisos |
|---|---|---|
| Staging | **R$ 10** | 50%, 90% e 100% (o padrão do Google) |
| Produção | **R$ 50** | **50%, 90% e 100%** |

O que a documentação oficial confirma ([Criar, editar ou excluir orçamentos e alertas](https://cloud.google.com/billing/docs/how-to/budgets) e [Destinatários dos alertas](https://cloud.google.com/billing/docs/how-to/budgets-notification-recipients), consultados em 16/12/2026; veja a nota abaixo sobre a forma de consulta):

- Ao criar um orçamento, os avisos padrão já vêm em **50%, 90% e 100%** do valor, sobre o gasto **real**. Dá para adicionar ou remover regras.
- Os alertas por e-mail exigem **ao menos uma regra de limite** e **ao menos uma opção de destinatário** ligada.
- Por padrão, o e-mail vai para os **Administradores da conta de cobrança** e os **Usuários da conta de cobrança**. É possível acrescentar destinatários (até 5 e-mails) pelo Cloud Monitoring.
- **O primeiro e-mail pode demorar várias horas.**
- Alertas **não bloqueiam** o uso nem a cobrança.

Passos (a ordem e os nomes das telas são **a confirmar**; siga a tela e me avise se diferir):

1. Abra o [Google Cloud Console](https://console.cloud.google.com/), entre em **Faturamento (Billing)** e escolha a conta de cobrança usada no Blaze.
2. Vá em **Orçamentos e alertas (Budgets & alerts)** e crie um orçamento.
3. Dê um nome (por exemplo, `staging-10` ou `producao-50`).
4. **Escopo:** restrinja o orçamento ao **projeto certo** (staging ou produção). Sem isso, o alerta soma os dois projetos. Como restringir por projeto: **a confirmar**.
5. **Valor:** escolha um valor específico e digite **10** (staging) ou **50** (produção). A **moeda** segue a da conta de cobrança; se não for real (BRL), me avise, porque o valor teria de ser convertido: **a confirmar**.
6. **Regras de limite:** deixe **50%, 90% e 100%** (gasto real).
7. **Notificações:** deixe ligado o e-mail aos administradores e usuários da conta de cobrança. Se quiser, acrescente o e-mail de outra pessoa de confiança.
8. Salve.

O orçamento do tipo **"limite de gasto" (spend cap)** é **outra coisa**: tem limites fixos em 50%, 80% e 100% e **bloqueia** novos usos. **Não crie esse tipo**: não foi pedido e pode derrubar o site.

> Nota sobre a consulta: a página de orçamentos do Cloud Billing redireciona (301) para `docs.cloud.google.com`, que não está na lista de hosts autorizados para a pesquisa. Por isso essa página **não foi aberta**; usei apenas o resumo que a busca restrita a `cloud.google.com` devolveu. Os passos de tela, o escopo por projeto e as permissões exigidas ficam como "a confirmar".

## Parte 7: domínios autorizados do login (nos dois projetos)

O login do Firebase Authentication só funciona nos sites que estão numa **lista de domínios autorizados** de cada projeto. Se o site abrir num endereço que não está na lista, o login falha, mesmo com tudo certo no resto. Você só precisa cadastrar dois endereços, um em cada projeto.

**Onde fica a lista:** no console do Firebase, em **Authentication > Settings (Configurações) > Authorized domains (Domínios autorizados)**, com a opção de adicionar um domínio ([Login por link de e-mail na web](https://firebase.google.com/docs/auth/web/email-link-auth), consultado em 16/12/2026; [Login por telefone na web](https://firebase.google.com/docs/auth/web/phone-auth), consultado em 16/12/2026, que cita "Authorized domains" e "Add domain"). Os nomes exatos dos botões na tela: **a confirmar**. Digite só o endereço, sem `https://`: o exemplo da documentação é `www.example.com` (mesma página de login por link, 16/12/2026).

**O que cadastrar em cada projeto:**

| Projeto | Domínio a cadastrar | O que é |
|---|---|---|
| **Staging** | `staging--associacao-moradores-bosque.netlify.app` | endereço da branch `staging` no Netlify |
| **Produção** | `associacao-moradores-bosque.netlify.app` | endereço do site de verdade |

**E o `localhost`?** Atenção: a documentação diz que o Firebase Authentication **"no longer includes `localhost` as an authorized domain by default"** (não inclui mais o `localhost` por padrão) e que, em projetos criados depois de 28/04/2025, ele não vem na lista ([Login por link de e-mail na web](https://firebase.google.com/docs/auth/web/email-link-auth), consultado em 16/12/2026). Como nossos projetos são novos, **não conte com o `localhost` já na lista**: ao abrir a lista, confira se ele aparece. Só precisa dele quem testa no computador; se for o caso, a documentação desencoraja o uso do `localhost` em projetos de produção, então **adicione-o apenas no staging**. O que aparece na tela do projeto: **a confirmar**.

**As prévias dos PRs NÃO entram na lista.** O endereço de cada prévia muda a cada PR (`deploy-preview-N--associacao-moradores-bosque.netlify.app`, com um número novo toda vez). Cadastrar um por um não faz sentido, e a lista ficaria cheia de endereços velhos. **Curinga de subdomínio** (algo como `*.netlify.app`): a documentação consultada **não diz** se a lista aceita (nas páginas de [redirecionamento](https://firebase.google.com/docs/auth/web/redirect-best-practices), [login por link](https://firebase.google.com/docs/auth/web/email-link-auth), [login por telefone](https://firebase.google.com/docs/auth/web/phone-auth) e [login com Google](https://firebase.google.com/docs/auth/web/google-signin), todas consultadas em 16/12/2026, não há nada sobre curinga): **a confirmar**. Mesmo que aceitasse, **não use**: liberaria o login para sites de terceiros no mesmo servidor de hospedagem.

**O que isso muda nos testes:**

- **Teste o login no endereço da branch `staging`**, não nas prévias dos PRs.
- As prévias servem para **ver o visual** (telas, textos, cores). Se o login falhar numa prévia, **é esperado** e não é defeito do PR.
- Depois que um PR entra na `staging`, o login é testado no endereço da `staging`.

## O que NÃO fazer

- **Não crie chaves de conta de serviço** (arquivos `.json` de "Service Account Key"), nem baixe ou envie nenhuma. O deploy usará Workload Identity Federation, sem chave.
- **Não ative nada fora do escopo:** só Authentication (e-mail e senha), Firestore e Storage. Nada de Hosting agora, Functions, Realtime Database, Analytics, Gemini ou outros provedores de login. (O Hosting entra em outra tarefa.)
- **Não ligue o App Check ainda.** Ele vem depois, em outra tarefa.
- **Não use o modo de teste do Firestore** (deixa o banco aberto a qualquer pessoa).
- **Não crie orçamento do tipo "limite de gasto".**
- **Não compartilhe senhas, códigos de verificação, chaves privadas ou arquivos `.json` de credenciais.** Eu só preciso dos **IDs** e das **regiões**.
- **Não tente trocar para a conta da associação agora** (é a AB-109).
- **Não tente mudar a região depois de criada.** Em caso de erro, **pare e me avise** antes de seguir.

## Checklist final (marque aqui)

> **Situação em 30/12/2026.** Os projetos `associacao-bmbf-staging` e `associacao-bmbf` foram criados **no plano Spark**. Já estão feitos nos dois: Authentication com e-mail/senha, Firestore em `southamerica-east1` (modo de produção), domínios autorizados e app Web registrado, sem Hosting. **Ainda não foram feitos:** plano Blaze, Cloud Storage e os orçamentos (R$ 10 e R$ 50, que dependem do Blaze). Veja `docs/firebase/PLANO-SPARK.md`.

**Staging** (`associacao-bmbf-staging` ou o ID que ficou)
- [ ] Projeto criado, ID anotado
- [ ] Plano Blaze ligado
- [ ] Authentication: método E-mail/senha ligado (e nenhum outro)
- [ ] Firestore criado em `southamerica-east1`, em modo de produção
- [ ] Storage criado em região dos EUA (`US-CENTRAL1`, `US-EAST1` ou `US-WEST1`)
- [ ] Orçamento de R$ 10 criado, restrito ao projeto, e-mail ligado
- [ ] Domínio `staging--associacao-moradores-bosque.netlify.app` na lista de domínios autorizados do Authentication (Parte 7)

**Produção** (`associacao-bmbf` ou o ID que ficou)
- [ ] Projeto criado, ID anotado
- [ ] Plano Blaze ligado
- [ ] Authentication: método E-mail/senha ligado (e nenhum outro)
- [ ] Firestore criado em `southamerica-east1`, em modo de produção
- [ ] Storage criado em região dos EUA (`US-CENTRAL1`, `US-EAST1` ou `US-WEST1`)
- [ ] Orçamento de R$ 50 criado, restrito ao projeto, avisos em 50%, 90% e 100%, e-mail ligado
- [ ] Domínio `associacao-moradores-bosque.netlify.app` na lista de domínios autorizados do Authentication (Parte 7)

**Conferência**
- [ ] Nenhuma chave de conta de serviço foi criada
- [ ] Nada fora do escopo foi ligado e o App Check continua desligado

## O que me enviar de volta

Só isto, por mensagem:

1. **ID do projeto de staging**
2. **ID do projeto de produção**
3. **Região do Firestore** de cada projeto (esperado: `southamerica-east1`)
4. **Região do Storage** de cada projeto (uma das três dos EUA)
5. Se a moeda dos orçamentos é **real (BRL)**
6. Qualquer tela que **não bateu** com o guia, descrita em palavras (se quiser, um print **sem** dados pessoais, senhas ou chaves)

**Nunca envie** senhas, códigos, chaves privadas, arquivos de credenciais (`.json`) nem tokens.

## Resumo do que ficou "a confirmar"

- Regras exatas do ID do projeto.
- Nome exato de botões e menus (upgrade para o Blaze, início do Authentication).
- Edição do Firestore (Standard) e ID do banco `(default)` na tela de criação.
- Se a região do Storage pode ser alterada depois (a do Firestore, não).
- Região do Storage diferente da do Firestore (previsto no planejamento, não tratado na documentação consultada).
- Passos de tela do orçamento, restrição por projeto, moeda (BRL) e permissões necessárias.
- Papel de Owner automático para quem cria o projeto.
- Domínios autorizados: nomes exatos dos botões; se o `localhost` aparece na lista (a documentação diz que projetos criados depois de 28/04/2025 não o trazem por padrão); se a lista aceita curinga de subdomínio (a documentação consultada não diz; não usar).
