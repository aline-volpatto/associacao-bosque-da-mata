# Publicação no Netlify — passo a passo

Guia para a responsável publicar o site da Associação de Moradores do Bosque da Mata. O agente **não** faz deploy: ele só deixou o projeto pronto (`netlify.toml` e `public/robots.txt`). A publicação usa o plano gratuito do Netlify, sem funções nem formulários do Netlify.

## Antes de publicar

- [ ] Os PRs da entrega que devem ir ao ar estão aprovados e com merge na `main`.
- [ ] O CI da `main` está verde no GitHub (aba **Actions**).
- [ ] Opcional, no seu computador: `npm ci` e depois `npm run check` (lint, testes e build) terminam sem erro.

## 1. Criar o site no Netlify a partir do repositório

O Netlify mudou o nome de alguns menus. Se não achar um nome, procure o outro entre parênteses.

1. Entre em <https://app.netlify.com> com a sua conta.
2. Clique em **Add new project** (ou **Add new site**) → **Import an existing project**.
3. Escolha **GitHub**. Se o GitHub pedir para instalar o app do Netlify:
   - marque **Only select repositories** (somente os repositórios escolhidos);
   - escolha **só** `aline-volpatto/associacao-bosque-da-mata`;
   - **nunca** marque **All repositories**: assim o Netlify não enxerga os seus outros projetos.
4. Selecione o repositório `aline-volpatto/associacao-bosque-da-mata`.

## 2. Configurações de build

O Netlify lê tudo do arquivo `netlify.toml`, então os campos já aparecem preenchidos. Confira se estão assim:

| Campo | Valor |
| --- | --- |
| Branch to deploy | `main` |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Versão do Node | 22 (definida no `netlify.toml`, em `NODE_VERSION`) |

Não é preciso cadastrar nenhuma variável de ambiente nem segredo.

## 3. Publicar

1. Clique em **Deploy** e aguarde o status **Published**.
2. Se o deploy falhar, abra o log em **Deploys** → (o deploy com erro) e copie a mensagem para o Tech Lead.
3. Opcional: em **Project configuration** (ou **Site configuration**) → **Change project name** (ou **Change site name**), escolha um nome para o endereço `https://<nome>.netlify.app`. Domínio próprio fica para a Entrega 2.

A partir daí, cada merge na `main` gera um novo deploy automático.

## 3.1. Ajustes de segurança do projeto no Netlify

Em **Project configuration** (ou **Site configuration**) → **Build & deploy** → **Continuous deployment**:

- [ ] **Branches:** a `main` é a branch de produção. Em *Branch deploys*, publique **só a `main` e a `staging`** (opção *Let me add individual branches*, adicionando `staging`; ver a seção "Site de teste"). Nenhuma outra branch deve ser publicada.
- [ ] **Deploy Previews:** desative as prévias de PRs vindos de *forks* (cópias do repositório feitas por outras pessoas) ou exija aprovação antes de publicá-las. Assim ninguém de fora consegue publicar uma versão do site pelo seu Netlify.
- [ ] **Logs de deploy:** em *Deploy log visibility*, deixe **privados** (*Logs are private*), para que só você veja os registros dos deploys.

## 3.2. Site de teste (staging) e promoção para o site público

Desde a AB-057, as mudanças passam por uma branch `staging` antes de chegar à `main`. A `main` é o site público; a `staging` é o site de teste.

**Uma vez só, no Netlify** (a responsável faz):
1. **Project configuration** → **Build & deploy** → **Continuous deployment** → **Branches and deploy contexts**.
2. Em *Production branch*, confirme `main`.
3. Em *Branch deploys*, escolha **Let me add individual branches** e adicione `staging`.
4. Depois do primeiro deploy, o site de teste fica em `https://staging--<nome>.netlify.app` (o endereço aparece em **Deploys**).
5. Confira nele os mesmos itens da seção 4: o `x-robots-tag: noindex, nofollow` vem do `netlify.toml` e vale também para o site de teste. O endereço é aberto a quem tiver o link; a proteção por senha do Netlify depende do plano, conferir antes de contar com ela.

**No dia a dia**
1. Cada PR de issue tem base `staging`. Quando você faz o merge, só o site de teste muda.
2. Quando houver mudanças suficientes, peça a promoção. O agente abre um PR **`staging` → `main`** com a lista do que entra e o que conferir.
3. Confira o site de teste. Se estiver tudo certo, faça o merge da promoção: o Netlify publica a `main` e o site público muda.
4. Se algo precisar mudar, a correção entra por PR na `staging` e a promoção é atualizada.

A `main` não tem proteção de branch (decisão da responsável). O freio é que só você faz merge.

## 4. Verificação depois do deploy

Use o endereço publicado (`https://<nome>.netlify.app`) em cada passo.

- [ ] **O site abre.** A página inicial aparece, com o tema claro ou escuro conforme o seu sistema.
- [ ] **Cabeçalho `X-Robots-Tag`.** No navegador: abra as ferramentas do desenvolvedor (F12 ou `Cmd + Option + I`), aba **Rede** (Network), recarregue a página, clique na primeira linha (o documento) e, em **Cabeçalhos de resposta**, confira `x-robots-tag: noindex, nofollow`. No terminal, o mesmo resultado:

  ```bash
  curl -I https://<nome>.netlify.app/
  ```

  Na resposta devem aparecer `x-robots-tag: noindex, nofollow`, `content-security-policy`, `x-content-type-options: nosniff`, `referrer-policy`, `permissions-policy`, `x-frame-options: DENY`, `cross-origin-opener-policy: same-origin`, `cross-origin-resource-policy: same-origin` e `strict-transport-security` (este último o próprio Netlify envia, para o navegador sempre usar HTTPS).
- [ ] **Meta robots.** Clique com o botão direito na página → **Exibir código-fonte** e procure `<meta name="robots" content="noindex, nofollow" />`.
- [ ] **Console sem erros de CSP.** Nas ferramentas do desenvolvedor, aba **Console**, recarregue a página e navegue por alguns itens do menu. Não deve aparecer nenhuma mensagem com "Content Security Policy" ou "Refused to load/apply/execute".
- [ ] **Rota interna recarregada.** Abra uma página do menu (por exemplo, o Calendário), recarregue com F5 e confira que ela abre normalmente, sem a página de erro do Netlify ("Page not found").
- [ ] **`robots.txt` liberado.** Abra `https://<nome>.netlify.app/robots.txt` e confira que aparece `Allow: /` e **não** aparece `Disallow: /`. O rastreamento fica liberado de propósito: o buscador precisa ler o `noindex` para não listar o site.

Se algum item falhar, anote qual foi e envie ao Tech Lead (de preferência com um print).

## Observação sobre o teste local

`npm run preview` mostra o site gerado em <http://localhost:4173>, mas **não** aplica os cabeçalhos do `netlify.toml` (CSP, `X-Robots-Tag` etc.): eles só valem no Netlify. Por isso a CSP (a regra que bloqueia códigos estranhos) só pode ser verificada no site publicado, seguindo a seção 4 acima.
