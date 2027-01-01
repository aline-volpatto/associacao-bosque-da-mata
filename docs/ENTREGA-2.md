# Entrega 2 — Área do morador, login, papéis e painel do administrador

Decisões da responsável em 11/12/2026, adaptadas às de 15 e 16/12/2026 (hospedagem no Netlify, AB-070). Esta seção substitui o roadmap da Entrega 2 no `CLAUDE.md`. Regras de governança, permissões, fluxo de issues e PRs continuam as mesmas.

## Infraestrutura (decidida)

- **Firebase**, plano **Blaze** com alerta de orçamento. O objetivo é custo zero: tudo deve caber nas cotas gratuitas.
- **Dois projetos Firebase:** `staging` (alerta de R$ 10) e `produção` (alerta de R$ 50, com avisos em 50%, 90% e 100%). Os alertas são criados pela responsável; o agente fornece o passo a passo.
- **O site continua no Netlify**, no mesmo endereço (`netlify.toml`, `noindex` e redirecionamentos não mudam). O Firebase é **só o backend**.
- **Serviços usados:** Firebase Authentication (e-mail e senha), Firestore (dados, região `southamerica-east1`), Cloud Storage for Firebase (fotos e comprovantes, região dos EUA para valer a cota gratuita), App Check com reCAPTCHA (proteção contra cadastros automatizados).
- **Situação dos projetos (30/12/2026):** criados no plano Spark, sem Cloud Storage. O que depende do Storage está bloqueado até o Blaze: ver `docs/firebase/PLANO-SPARK.md`.
- **Sem backend próprio nesta entrega:** o site fala direto com o Firebase, e a segurança fica nas regras do Firestore e do Storage. FastAPI e Cloud Functions ficam para uma entrega futura, quando surgir algo que exija servidor (e-mail automático, tarefas agendadas, pagamentos).
- **Sem Firebase Hosting:** não há migração do site. Sem trocar o endereço, o Hosting serviria em `web.app`.
- **Ambientes por contexto do Netlify:** as variáveis de configuração do Firebase mudam por contexto. A branch `staging` e as prévias dos PRs (Deploy Preview) usam o projeto de **staging**; a `main` usa o de **produção**. As chaves web do Firebase são públicas por desenho; a segurança está nas regras e no App Check.

## CI/CD (staging → produção)

- **PR:** lint, testes, build, testes das regras de segurança no emulador do Firebase e verificações de segurança (Dependabot, CodeQL, `npm audit`, `gitleaks`). Cada PR ganha um link de prévia: o Deploy Preview do Netlify, ligado ao projeto Firebase de staging (não há preview channel do Hosting).
- **Site:** o GitHub Actions não publica o site; o Netlify publica a `staging` (site de teste) e a `main` (site público), como no fluxo `staging` → `main` do `CLAUDE.md`, que continua valendo.
- **Regras e índices (Firestore e Storage):** o GitHub Actions publica em **staging** ao mergear na `staging`, com testes de fumaça. Em **produção**, só depois da aprovação da responsável no GitHub Environment `production`.
- **Ordem:** cada mudança de regra deve ser compatível com a versão anterior do site e vai a produção **antes** da promoção `staging` → `main`.
- **Autenticação do GitHub Actions no Google Cloud** por Workload Identity Federation, **sem chaves guardadas** no GitHub, com uma conta de serviço por ambiente e permissões mínimas.
- **Staging só com dados fictícios**, criados por script de seed. Nunca dados reais de moradores.

## MCP para desenvolvimento

- O servidor MCP oficial do Firebase é configurado no `.mcp.json` do repositório, limitado a `auth,firestore,storage`, e aponta **só para staging**.
- Permissões em `.claude/settings.json`: leitura liberada, alterações com confirmação, exclusão de dados e qualquer operação em produção negadas. A mudança de permissões é proposta pelo agente e aplicada pela responsável.

## Papéis

| Ação | Morador | Administrador | Desenvolvedor |
|---|---|---|---|
| Ver as páginas de morador, confirmar presença, abrir ocorrência, registrar pet | ✓ | ✓ | ✓ |
| Aprovar, recusar e excluir moradores | | ✓ | ✓ |
| Publicar no mural, criar eventos, links de reunião, fotos e parceiros | | ✓ | ✓ |
| Moderar registros e fotos de pets | | ✓ | ✓ |
| Mudar o papel de usuários | | | ✓ |

- O papel e o status de cada usuário ficam num documento `usuarios/{uid}`; as regras do Firestore e do Storage consultam esse documento em toda operação.
- Ninguém altera o próprio papel nem o próprio status. Sempre deve existir pelo menos um desenvolvedor. O primeiro desenvolvedor é criado por um script executado pela responsável, nunca pela interface.
- Log de auditoria (coleção somente de inclusão): quem aprovou, recusou, excluiu ou mudou o papel de quem, e quando.

## Cadastro e login

- Campos do cadastro: os definidos no `PLANEJAMENTO.md` (D1–D18), mais o endereço no bairro e **uma foto** do comprovante de residência. **Sem CPF.** Qualquer outro campo novo passa pela aprovação da responsável.
- Status: `pendente` → `aprovado`. **Recusar é excluir** (decisão de 18/12/2026, AB-125): o painel apaga o comprovante no Storage e o documento do cadastro, e a auditoria registra só quem recusou e quando, sem dados do recusado; não existe status `recusado` gravado. Recadastro com o mesmo e-mail depois da recusa: risco aceito. O usuário pendente entra no sistema, mas só vê a tela "aguardando aprovação".
- **Comprovante obrigatório** (AB-125): o documento é criado já com `comprovante: true` (declarado pelo cliente) e o arquivo é enviado em seguida (documento primeiro, arquivo depois); a aprovação é negada sem esse campo. As regras não conferem o arquivo: quem aprova confere no painel, e a aprovação (AB-083) deve checar se o arquivo existe. Recusar apaga documento, arquivo e grava a auditoria, nessa ordem; o dono apaga o próprio comprovante enquanto pendente (exclusão da própria conta).
- **Comprovante:** ao aprovar, o painel apaga o arquivo do Storage e grava apenas "comprovante conferido em [data] por [administrador]". Uma regra de ciclo de vida do bucket apaga comprovantes com mais de 30 dias (rede de segurança). O comprovante só pode ser lido por administradores e desenvolvedores.
- **QR code:** aponta para `/cadastro?origem=<identificador>` (ex.: `reuniao-2027-01`). A origem é gravada no cadastro, e o painel mostra quantos cadastros vieram de cada origem. O administrador gera o QR de cada reunião no painel (biblioteca de QR code sujeita à aprovação de dependência).
- O morador pode excluir a própria conta. A exclusão apaga os dados dele no Firestore e no Storage.
- Recuperação de senha e verificação de e-mail pelo Firebase Authentication.

## Fotos e limites (para manter custo zero)

| Tipo | Quem envia | Limite | Tamanho |
|---|---|---|---|
| Evento | Administrador | até 30 por evento, mais uma miniatura de cada | foto reduzida a 1600 px (~300 KB), miniatura a 400 px (~40 KB) |
| Pet | Morador aprovado | até 3 por pet (`1.jpg`, `2.jpg` e `3.jpg`) | reduzida a 800 px (~120 KB) |
| Comprovante | Quem se cadastra | 1 | reduzida a 1200 px (~250 KB), apagada após a decisão |

- A redução é feita no navegador, antes do envio, e descarta os metadados (incluindo a localização da foto).
- As regras do Storage aceitam só `image/*` e no máximo 2 MB por arquivo, nos caminhos e nomes fixos acima.
- Imagens servidas com cache longo, e as listas sempre mostram as miniaturas.

## Páginas

**Públicas:** as da Entrega 1, exceto os itens marcados com * no desenho, que passam para a área do morador.

**Área do morador (só aprovados):**
- **Mural do bairro** (página inicial da área): avisos, próximos eventos, links de reunião e atualizações de ocorrências, do mais novo para o mais antigo. **Só administradores publicam**; moradores leem e confirmam presença em eventos. Não copiar o visual de nenhuma rede social: o padrão é de feed, mas a identidade visual é a da plataforma.
- **Grupos de WhatsApp** com os links reais (pergunta em aberto: quais números de administradores dos grupos aparecem).
- **Ocorrências:** envio real, que o administrador acompanha num quadro no painel (recebida, em andamento, resolvida).
- **Eventos e fotos:** galeria com as fotos enviadas pelo administrador. **Fotos é só para moradores aprovados**. Todo evento tem **visibilidade** ("aberto a todos" ou "só moradores"), escolhida por quem o cria (administrador ou desenvolvedor); o formulário sempre pergunta. Quem não entrou vê só os eventos abertos; os de moradores aparecem para quem entrou e foi aprovado, e as regras do Firestore aplicam isso.
- **Espaço Pet:** adoção e pets perdidos ou encontrados, com fotos.
- **Faça parte:** voluntários.

**Painel do administrador:** cadastros pendentes (com a foto do comprovante), moradores, mural, eventos e fotos, links de reunião, parceiros, quadro de ocorrências, moderação do Espaço Pet, QR codes por origem e log de auditoria. **Painel do desenvolvedor:** tudo o que o administrador faz, mais a gestão de papéis.

## LGPD

- Coletar o mínimo; nada de CPF.
- Política de privacidade publicada antes de abrir o cadastro, informando: quais dados são coletados e para quê, que fotos e comprovantes ficam temporariamente em servidores fora do Brasil, que o comprovante é apagado após a conferência, e como o morador exclui a própria conta. O texto é redigido pelo agente e aprovado pela responsável.
- Aceite da política obrigatório no cadastro.

## Fora do escopo desta entrega

FastAPI, Cloud Functions, e-mail automático, pagamentos, publicações de moradores no mural e servidor MCP da própria plataforma.

## Ordem sugerida das ondas

1. **Fundação:** guia de criação dos projetos e alertas (executado pela responsável), Workload Identity Federation, ambientes por contexto do Netlify, pipeline de regras e índices staging → produção, MCP do Firebase em staging.
2. **Identidade:** login, cadastro com QR, papéis, regras do Firestore e do Storage com testes no emulador, primeiro desenvolvedor, política de privacidade.
3. **Painel:** aprovação de moradores (com a exclusão do comprovante), log de auditoria, gestão de papéis.
4. **Área do morador:** mural, grupos de WhatsApp, ocorrências com quadro, eventos e fotos, Espaço Pet, Faça parte.
