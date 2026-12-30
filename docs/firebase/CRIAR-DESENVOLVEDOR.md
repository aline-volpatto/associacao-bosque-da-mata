# Criar o primeiro desenvolvedor (AB-116)

**Decisão da responsável (18/12/2026): "Eu crio desenvolvedores"**, só por script, feito por ela. Nenhuma operação do cliente (site, painel, regras do Firestore) cria ou promove um desenvolvedor, nem um desenvolvedor a outro. O painel só muda papéis entre `morador` e `administrador`.

Por que por script: o Admin SDK roda com credencial de serviço e ignora as regras, então é o único caminho que pode gravar `papel: 'desenvolvedor'` em `usuarios/{uid}`. As regras (`firestore.rules`) garantem o resto.

## Estado desta documentação

- Este guia **não foi executado** e o repositório **não contém o script nem credenciais**.
- O script exige a dependência `firebase-admin`, que **não está no `package.json`**. Instalar exige autorização da responsável (a fonte é o registro oficial do npm, pacote `firebase-admin`). Até lá, não instalar nada.
- O projeto Firebase real ainda não existe neste repositório (só o emulador `demo-bosque`); os passos abaixo valem depois que ele for criado.

## Passo a passo (feito pela responsável, no próprio computador)

1. **Conta do desenvolvedor.** Crie o usuário no Firebase Authentication (console do Firebase, aba Authentication, "Adicionar usuário") ou deixe a pessoa se cadastrar pelo site. Copie o UID dela.
2. **Credencial administrativa, fora do repositório.** No console do Google Cloud do projeto, crie uma conta de serviço com o papel mínimo necessário (acesso ao Firestore) e gere a chave JSON. Guarde o arquivo **fora da pasta do projeto** (por exemplo, `~/segredos/`) e nunca o envie ao Git. Apague a chave quando terminar.
3. **Aponte para a credencial por variável de ambiente**, só na sessão do terminal: `export GOOGLE_APPLICATION_CREDENTIALS="/caminho/fora/do/repo/chave.json"`.
4. **Rode um script de uma vez só** (sugestão de conteúdo, a ser escrito e aprovado antes; não faz parte do repositório). Ele faz o equivalente a:
   - inicializar o Admin SDK com as credenciais padrão da variável acima;
   - gravar `usuarios/{uid}` com `papel: 'desenvolvedor'` e `status: 'aprovado'` (mantendo os demais campos do cadastro: nome, e-mail, telefone, endereço, voluntário, origem, aceite da política e criado em);
   - gravar um registro em `auditoria` (`acao: 'mudou_papel'`, `alvoUid`, `porUid` com o UID de quem executou, `em` com o horário do servidor).
5. **Confira** no console do Firestore que o documento tem `papel: 'desenvolvedor'` e `status: 'aprovado'`, e entre no site com a conta para verificar o acesso.
6. **Limpe:** apague a chave JSON, feche o terminal (a variável some) e confirme com `git status` que nada novo entrou no repositório.

Para criar outro desenvolvedor no futuro, repita do passo 1 (ou só os passos 3 a 6 se a conta já existir). Rebaixar ou apagar um desenvolvedor também é só por script.

## O que as regras garantem (provado pelo job "Regras no emulador" do CI)

- Cadastro novo só entra como `morador` e `pendente`.
- Quem muda papel pelo cliente é só o desenvolvedor, e só de `morador` para `administrador` e de volta; nunca para `desenvolvedor`, nunca o próprio e nunca o de outro desenvolvedor.
- Ninguém rebaixa, recusa ou apaga um desenvolvedor pelo cliente.

Testes: `src/regras-test/firestore-desenvolvedor.test.js` e `src/regras-test/firestore-usuarios.test.js`.
