# Pedido de autorização: dependência `firebase-admin` (AB-130)

**Para:** responsável pelo projeto. **Situação:** aguardando a sua decisão. Nada foi instalado e o `package.json` não foi alterado.

## Resumo em 30 segundos

- **O que se pede:** autorização para (talvez) adicionar o pacote `firebase-admin` ao projeto.
- **Para quê:** só para um script de uso único que cria o **primeiro desenvolvedor** (veja `docs/firebase/CRIAR-DESENVOLVEDOR.md`).
- **Recomendação:** **não autorizar agora.** Para criar o primeiro desenvolvedor existe um caminho **sem nenhuma dependência nova**: editar o documento direto no console do Firebase (seção "Alternativas"). Só vale autorizar se, no futuro, criar desenvolvedores virar algo frequente.

## O que é

`firebase-admin` é a biblioteca oficial do Google/Firebase para programas **de servidor ou de linha de comando** falarem com o Firebase como "administrador". Ela entra com uma **credencial de conta de serviço** (um arquivo JSON secreto) e, por isso, **ignora as regras de segurança** do Firestore. É exatamente isso que o script precisa: as regras do projeto proíbem de propósito que o site ou o painel criem um desenvolvedor, então só uma ferramenta administrativa consegue gravar `papel: 'desenvolvedor'`.

## Por que seria necessária (e por que talvez não seja)

O único uso previsto é gravar, uma vez, dois documentos: `usuarios/{uid}` com `papel: 'desenvolvedor'` e `status: 'aprovado'`, e um registro em `auditoria`. Isso não exige a biblioteca; exige apenas **algum caminho administrativo**. Os caminhos possíveis:

| Opção | Dependência nova? | Esforço | Observação |
|---|---|---|---|
| **A. Console do Firebase** (editar o documento na aba Firestore) | Não | Baixo: alguns cliques | O console usa o login Google da responsável e **não passa pelas regras**. Não há chave JSON para guardar. Recomendada para o primeiro desenvolvedor. |
| **B. API REST do Firestore com a credencial da responsável** (`gcloud auth print-access-token` + `curl`) | Não (usa a ferramenta `gcloud` do Google, instalada fora do projeto) | Médio | Repetível e escrevível em script, sem chave JSON em disco. Exige instalar e logar o `gcloud`. |
| **C. Script com `firebase-admin`** | **Sim** | Médio | Mais cômodo e repetível, mas traz a dependência e exige gerar uma chave JSON de conta de serviço. |

Limite da opção A: o horário e o `porUid` do registro de auditoria precisam ser digitados à mão (o console não preenche "horário do servidor" sozinho, embora ofereça o tipo timestamp). É aceitável para um único desenvolvedor.

## Origem e dados do pacote (consultados no registro oficial do npm, sem instalar)

- **Pacote:** `firebase-admin`, repositório oficial `github.com/firebase/firebase-admin-node` (organização Firebase, do Google).
- **Mantenedores no npm:** contas do Google (`firebase-ops <firebase-npm@google.com>`, `google-wombot`, `lahirumaramba.google`, `ajp.google`, `chholland`) e uma conta pessoal (`feiyang.chen`).
- **Versão estável atual:** **14.7.0** (publicada/atualizada em 15/12/2026).
- **Licença:** **Apache-2.0** (livre, uso comercial permitido).
- **Exige Node:** `>=22`, o mesmo que o projeto já exige (`package.json`, `engines`).
- **Custo:** **zero** (pacote gratuito; a conta de serviço e o uso do Firestore dentro da cota gratuita não geram cobrança).
- **Integridade da versão 14.7.0** (hash que o `package-lock.json` guardaria): `sha512-DRBwkLPCNl+mTzRH+GDnifFbFCC55qK/zI3du+ysjRjxahGPFTokHUcsCk47yxwBct4H85WdF9DaNQMqYn75LQ==`

## Peso e dependências

- **Tamanho do pacote descompactado:** cerca de **1,4 MB** (só o `firebase-admin`).
- **Dependências diretas (7):** `jwks-rsa`, `jsonwebtoken`, `@fastify/busboy`, `fast-deep-equal`, `google-auth-library`, `@firebase/database-types`, `@firebase/database-compat`. Cada uma traz as suas próprias; o total transitivo só se conhece ao instalar, o que não foi feito. Espere algumas dezenas de pacotes.
- **Efeito no site:** nenhum. Seria `devDependency` usada só por um script local; não entra no pacote publicado do site (Netlify) nem no navegador.
- **Observação:** o projeto já tem `firebase-tools` e `@firebase/rules-unit-testing`, mas **não** `firebase-admin` na árvore instalada hoje.

## Riscos

1. **Cadeia de suprimentos (supply chain).** Todo pacote npm pode, em tese, ser comprometido (conta de mantenedor invadida, versão maliciosa, dependência transitiva trocada). Quanto mais dependências, maior a superfície. Neste caso o risco é reduzido por ser pacote do Google com muitos usuários, mas não é zero, e as dependências transitivas são de mantenedores variados.
2. **Credencial de conta de serviço.** A chave JSON dá poder **total** sobre o Firestore enquanto existir, ignorando as regras. Se vazar (Git, e-mail, backup, pasta sincronizada), quem a tiver pode ler e escrever tudo, inclusive se tornar desenvolvedor. É o risco **maior** da opção C e não existe nas opções A e B.
3. **Script rodando com a chave** pode executar código das dependências com acesso à chave e ao computador. Por isso a chave só deve existir durante a execução.
4. **Custo de manutenção:** mais uma dependência para atualizar e vigiar com `npm audit`.

## Mitigações (valem se autorizar a opção C)

- **Versão fixa e exata** no `package.json` (`"firebase-admin": "14.7.0"`, sem `^` nem `~`), como o projeto já faz com `firebase-tools`.
- **`package-lock.json` versionado**, para que toda instalação use exatamente os mesmos pacotes e hashes.
- **`npm audit`** antes de rodar o script e a cada atualização; revisar o que mudou antes de subir de versão.
- **Instalar como `devDependency`**, para nunca ir ao site.
- **Rodar só local, na máquina da responsável. Nunca no CI** (GitHub Actions) e nunca com a chave como segredo do repositório.
- **Chave fora do repositório** (ex.: `~/segredos/`), papel mínimo (apenas acesso ao Firestore), passada por `GOOGLE_APPLICATION_CREDENTIALS` só na sessão do terminal, e **apagada** (e revogada no Google Cloud) logo depois de usar. Conferir com `git status` que nada novo entrou.
- **Script curto e revisado antes** (fica no PR para aprovação), sem rede além do Firebase.

## Recomendação

**Não autorizar `firebase-admin` agora.** Motivos: o uso é de **uma única vez**; a opção A resolve sem dependência, sem chave JSON e sem risco de supply chain; e as regras de segurança e o CI já provam que o cliente não consegue criar desenvolvedor. A dependência acrescentaria a maior superfície de risco do projeto (chave com poder total) para economizar poucos minutos.

Autorizar a opção C só se a responsável decidir que vai criar desenvolvedores com frequência. Nesse caso, a autorização deve vir com as mitigações acima.

## Decisão (a preencher pela responsável)

- [ ] **Não autorizo** `firebase-admin`; usar o console do Firebase (opção A). *(recomendado)*
- [ ] **Autorizo** `firebase-admin` 14.7.0 como `devDependency`, com as mitigações acima (opção C).
- [ ] Prefiro a opção B (REST + `gcloud`).

Data e assinatura: ____________________

## Estado desta entrega

Documento apenas informativo. Não foram alterados `package.json` nem `package-lock.json`, nenhuma dependência foi instalada e não existe script no repositório. Os dados do pacote (versão, licença, dependências, tamanho, mantenedores) foram lidos com `npm view firebase-admin` em 24/12/2026 e valem para essa data.
