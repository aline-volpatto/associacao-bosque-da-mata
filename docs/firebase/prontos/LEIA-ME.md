# Arquivos prontos de permissões (AB-129)

Gerados a partir de `docs/firebase/PEDIDO-AUTORIZACAO.md` (seções 3.2 e 3.3, versão revisada pela Security). **Nada aqui está ativo:** nada foi criado em `.claude/` nem na raiz. Só você aplica e testa.

## Onde colar

1. **`settings-sugerido.json`** vai **dentro** de `permissions` do `.claude/settings.json`. Não substitua o arquivo: junte as listas.
   - Copie cada item de `allow`, `ask` e `deny` para a lista de mesmo nome (sem repetir os que já existem).
   - **Remova** `"Bash(npm run *)"` do `allow`: ele é trocado pelos três scripts fechados (`lint`, `check`, `build`) que já estão no `allow` do arquivo sugerido. Sem isso o agente pode criar um script novo no `package.json` que chama o deploy.
   - **Confirmar:** `"Bash(node *)"` (já existente no `allow`) também deixa o agente rodar qualquer `node`. O `deny` de `node_modules/firebase-tools` cobre o caso do Firebase, mas decida se quer manter o `node *`.
   - Mantenha `enableAllProjectMcpServers` **desligado** (não ligue) e aprove o servidor `firebase` à mão quando o Claude Code perguntar.
2. **`mcp-sugerido.json`** vira o arquivo `.mcp.json` **na raiz** do repositório.
   - Troque `<TROQUE-PELO-CAMINHO-ABSOLUTO-DO-REPOSITORIO>` pelo caminho completo da pasta do projeto (a documentação do Firebase pede `--dir` absoluto). Exemplo: `/Users/alinev/Desktop/projetos_pessoais/associacao-bosque-da-mata`.
   - Só funciona depois de instalar o `firebase-tools` (AB-073: `npm ci --ignore-scripts`). **Confirmar** que o arquivo `node_modules/firebase-tools/lib/bin/firebase.js` existe depois de instalar; neste ambiente de trabalho ele ainda não estava instalado, então o caminho não foi verificado.
   - O nome `firebase` na chave deve ficar assim: é ele que forma o prefixo `mcp__firebase__` das permissões.
   - Antes de usar: conta Google **só do staging** para o login do MCP e nunca `firebase login` com a conta pessoal (seção 3.3 do pedido).

## Como testar

1. Abra uma sessão nova do Claude Code na pasta do projeto (as permissões são lidas ao iniciar).
2. Digite `/permissions` e confira que os itens aparecem nas abas de permitir, perguntar e negar.
3. Confira o servidor com `/mcp`.
4. Teste um bloqueio: peça para rodar `firebase deploy`; deve ser negado sem perguntar.
5. **Confirmar** (o pedido deixou em aberto): o comportamento de `ask` com o prefixo `mcp__firebase__`, e se o MCP roda fora do sandbox de Bash.

## Como desfazer

- Apague do `.claude/settings.json` os itens que juntou (e, se quiser, devolva `"Bash(npm run *)"`).
- Apague o `.mcp.json` da raiz.
- O que está nesta pasta (`prontos/`) pode ficar: não tem efeito.

## O que cada grupo faz

- **allow (sem perguntar):** só leitura de configuração: ver ambiente, projeto, apps, regras de segurança, bancos, índices e coleções do Firebase; validar regras; ver o estado de um deploy. Também liberados `npm run lint`, `check` e `build`.
- **ask (pergunta antes):** leituras que podem trazer dado pessoal (documentos, consultas, usuários do Authentication, lista de projetos, URL de download do Storage), escritas de documento e de índice, e editar `.github/workflows/**`, `.firebaserc` e `firebase.json`.
- **deny (bloqueado):** publicar (`deploy`, `hosting`), logar, trocar de projeto, criar ou excluir projeto, app, banco, índice ou backup, alterar usuário, rodar o Firebase por atalhos (`npm exec`, `node_modules/.bin`, `bash -c`, `sh -c`, `zsh -c`), editar `.claude/**` e `.mcp.json`, e ler credenciais (`~/.config`, `gcloud`, `firebase-debug.log`, `.firebase/`).

Limite honesto: os padrões de `Bash(...)` são um freio, não uma barreira (o pedido explica). A proteção firme é conta sem papel na produção, credenciais fora do alcance e nenhum host do Google no sandbox.
