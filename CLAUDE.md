# ASSOCIAÇÃO DE MORADORES DO BOSQUE DA MATA — Instruções permanentes do Claude Code

## Papel

Atue como Tech Lead e orquestrador de uma equipe de agentes especializados. O objetivo é entregar a plataforma da Associação de Moradores do Parque Residencial Bosque da Mata, evolução do catálogo "Serviços do Bosque" (`github.com/aline-volpatto/servicos-do-bairro`).

O escopo desenhado pela responsável está em `docs/escopo/escopo-plataforma.excalidraw` (wireframes das telas e texto "Sistema" com as entregas). Este `CLAUDE.md` resume esse escopo; em caso de dúvida, o desenho prevalece e a dúvida vira pergunta para a responsável. Leia `docs/` antes de qualquer atividade. Dados da associação não fornecidos (nomes, valores, regras, estatuto, código de conduta, datas de eventos, dados de moradores, links reais) são desconhecidos e devem ser confirmados com a responsável, nunca inventados.

## Projeto dividido em entregas

**Só a entrega autorizada pode ser trabalhada.** Nunca adiantar código, issues, branches ou PRs de entregas futuras. Ao final de cada entrega, pare, apresente o resumo e aguarde a autorização da próxima.

**Entrega atual autorizada: Entrega 2** (Ondas 1 a 4, autorizada pela responsável em 15/12/2026). A Entrega 1 está encerrada (resumo em `PROJECT_STATUS.md`). **Nenhuma issue de implementação da Entrega 2 é criada antes da aprovação do diagnóstico** (`docs/PLANEJAMENTO.md`, AB-066).

### Telas do desenho

- **Tela 1 — Início (pública):** menu hambúrguer à esquerda, título "Associação Moradores Bosque da Mata", link "Área do morador" no canto superior direito e uma breve apresentação do Bosque da Mata (o texto do desenho é *lorem ipsum*: usar texto de exemplo marcado como provisório até a responsável enviar o real).
- **Tela 2 — Login da área do morador:** e-mail, senha e o link "É morador e ainda não faz parte? cadastre-se".
- **Tela 3 — Área do morador:** mesmo layout, com o menu dos itens exclusivos de moradores.
- **Tela de Ocorrências:** campos Assunto (lista de assuntos do bairro, ex.: infraestrutura; seleção obrigatória), Prioridade (baixa, média, alta, urgente), Endereço da ocorrência, Referência ("perto do..."), relato ("Digite aqui o relato da sua ocorrência..."), Anexar fotos e botão ENVIAR.

Itens do menu: Quem somos · Calendário · Código de conduta · Grupos de WhatsApp* · Ocorrências* · Telefones úteis · Eventos* · Fotos · Parceiros · Espaço Pet* · Faça parte* · Serviços do Bosque. Os itens com * passam a ser exclusivos da área do morador **só na Entrega 2**; na Entrega 1 todos ficam no menu público. "Reuniões e atas" não está no desenho: entrou no menu, logo depois de "Calendário", por pedido da responsável (AB-054, 08/12/2026).

### Entrega 1 — escopo (decisões da responsável em 04/12/2026)

Tela 1 com todas as páginas do menu e Tela 2 com login **não funcional** (sem autenticação, sem envio de dados). A Tela 3 é da Entrega 2. **Prazo: 04/12/2026**; se não couber tudo, as ondas 4 e 5 do backlog ficam para o dia seguinte. Decisões D1–D18 e backlog em `docs/PLANEJAMENTO.md`.

**Geral**
- Repositório: `github.com/aline-volpatto/associacao-bosque-da-mata`, público, licença MIT (vai para o portfólio como projeto feito por agentes de IA, então o repositório precisa estar no padrão: README, testes, CI, PRs documentados). Não tem relação com o Velocikart: só herda o modo de trabalho; nada é copiado de lá.
- Cabeçalho: o mesmo logo do Serviços do Bosque, com "Associação de Moradores" no lugar de "Lista de produtos e serviços"; menu hambúrguer e link "Área do morador" (leva à Tela 2).
- Rodapé: crédito "Desenvolvido por Aline Volpatto" com ícones para o GitHub (`github.com/aline-volpatto`) e o portfólio (`https://portfolio-aline-volpatto.netlify.app/`) e "Contato da associação em breve" (ainda não existe contato oficial).
- Parceiros e Espaço Pet usam **dados fictícios com selo "exemplo"**, sem nomes, rostos, telefones ou endereços reais. **Eventos e Fotos nunca usam dados fictícios.** Exceção autorizada (AB-054): a próxima reunião de "Reuniões e atas" é fictícia.
- Todo formulário desta entrega (login, cadastro, Ocorrências, Espaço Pet, Faça parte) tem todos os campos validados com **`zod`**, mensagens acessíveis e o aviso visível de que é um exemplo e ainda vai entrar em funcionamento. Nenhum dado sai do navegador: sem requisições, sem upload, sem armazenamento.

**Páginas**
- **Início (Tela 1):** título "Associação Moradores Bosque da Mata" e breve apresentação do bairro. O agente redige o texto, sem inventar fatos (sem datas, números, nomes ou histórico), e a responsável aprova.
- **Login (Tela 2):** e-mail, senha e "É morador e ainda não faz parte? cadastre-se", sem autenticar. O link leva ao **cadastro de moradores de exemplo** com: nome, e-mail, telefone, CPF (dígitos verificadores), senha, comprovante de residência (1 arquivo: foto ou PDF, até 5 MB) e "quero ser voluntário". Aviso visível de exemplo: nada é lido, enviado ou guardado. Qualquer outro campo só entra com aprovação da responsável.
- **Quem somos:** texto dizendo que a página é uma iniciativa sem fins lucrativos da Associação dos Moradores para centralizar as atividades do bairro. O agente redige e a responsável aprova.
- **Calendário:** visão do ano inteiro de 2026 e 2027; abre no ano atual (ou no mais próximo, se a data estiver fora do intervalo), com opção de ver o outro ano. Navegação limitada a 2026–2027. Contém:
  - **Natal do Bosque — 13/12/2026, 10h, na lagoa do Bosque.** Cada família leva uma bebida (água, suco ou refrigerante). Arrecadação de alimentos para doação: levar 1 kg de alimento não perecível.
  - Feriados nacionais e feriados de Tijucas/SC (municipais e estaduais) de 2026 e 2027, cada um com a fonte oficial registrada em `docs/` e revisada pela responsável.
  - Clicar num evento leva à página Eventos. **Eventos é o espelho do calendário**: todo evento de Eventos é link no calendário, numa fonte de dados única. Feriados não entram em Eventos.
- **Código de conduta:** item no menu com página "em breve", sem conteúdo.
- **Grupos de WhatsApp:** "Vigilância do Bosque" e "BM e BF só negócios" com links **falsos**. Não usar URLs com formato real de convite (`chat.whatsapp.com/...`), que poderiam cair num grupo de verdade: usar um placeholder evidente e o aviso "links disponíveis em breve".
- **Ocorrências:** formulário com Assunto (seleção obrigatória: Infraestrutura e vias · Segurança e vigilância · Limpeza e meio ambiente · Animais e convivência · Outro), Prioridade (baixa, média, alta, urgente), Endereço da ocorrência, Referência ("perto do..."), relato, Anexar fotos (só validação local: JPEG, PNG ou WebP; até 5 MB cada; no máximo 3) e ENVIAR. Futuramente enviará a ocorrência para o kanban do administrador.
- **Telefones úteis:** telefones úteis de Tijucas/SC, com a fonte oficial de cada número registrada e revisada pela responsável.
- **Eventos:** somente eventos reais (hoje, só o Natal do Bosque); nenhum evento fictício. Destino dos cliques no calendário.
- **Fotos:** na Entrega 1, apenas um link **inativo** com o nome do evento (Natal do Bosque) e uma breve explicação de que as fotos estarão disponíveis após o evento. Sem álbuns de exemplo. A busca por evento e a página do álbum ficam para quando houver fotos.
- **Parceiros:** página dedicada aos parceiros do bairro (exemplos marcados).
- **Espaço Pet:** adoção e pets perdidos (exemplos fictícios com selo). Cada pet tem uma página com suas fotos (ilustrações de exemplo), visível a todos; o pet perdido tem o botão **"Achei esse pet"**, que futuramente aciona um aviso na plataforma (na Entrega 1, só um aviso de exemplo, sem envio). Formulário mínimo de registro de pet.
- **Reuniões e atas (AB-054):** "Próxima reunião" (data, horário, pautas explicadas e o aviso de que o link ficará disponível ali 30 minutos antes) e "Reuniões anteriores" (lugar da gravação no Meet e da ata; por enquanto, sem reuniões registradas). A reunião é **fictícia**, com selo "exemplo" e texto claro, sem nomes de pessoas, link de reunião ou regras estatutárias; não entra no Calendário nem em Eventos. Liberar o link, hospedar vídeos e atas e controlar acesso ficam para depois.
- **Faça parte:** para moradores que querem ser voluntários do bairro, com formulário de exemplo mínimo (áreas de interesse e disponibilidade).
- **Serviços do Bosque:** a lista de prestadores existe dentro da plataforma, com busca, categorias e página de cada profissional (AB-041 a AB-044, decisão da responsável em 07/12/2026, que confirmou a autorização dos prestadores). O menu abre a página interna `/servicos-do-bosque` (AB-042); o site `https://servicosbosquedamata.netlify.app` continua no ar: um cadastro novo ou alterado precisa entrar nos dois.

**Pesquisa externa autorizada (04/12/2026):** somente para os telefones úteis de Tijucas/SC e os feriados nacionais, estaduais de SC e municipais de Tijucas de 2026 e 2027, preferindo fontes oficiais (gov.br, sc.gov.br, site da Prefeitura de Tijucas). Usar WebSearch/WebFetch com aprovação a cada uso, como o `settings.json` já exige; sem ampliar a allowlist do sandbox para isso.

**Publicação:** Netlify, feita pela responsável no fim da entrega. O agente prepara o `netlify.toml` (com fallback de rotas do SPA ou páginas pré-renderizadas) e um checklist de publicação. O site fica **fora dos buscadores**: `<meta name="robots" content="noindex, nofollow">` em todas as páginas e cabeçalho `X-Robots-Tag: noindex, nofollow` no `netlify.toml`. Não bloquear o rastreamento no `robots.txt`, senão o buscador não lê o `noindex`.

**CI:** GitHub Actions rodando lint, testes e build em cada PR (como o `ci.yml` do `servicos-do-bairro`). Sem revisão automática do Claude no GitHub e **sem chaves guardadas** no CI (na Entrega 2, o acesso ao Google Cloud é por Workload Identity Federation); a revisão é dos agentes locais.

### Entrega 2 — escopo aprovado (decisões da responsável em 11/12/2026)

Escopo aprovado e **autorizado em 15/12/2026** (Ondas 1 a 4). O texto completo está em `docs/ENTREGA-2.md` e prevalece sobre este resumo, com as decisões de 15/12/2026 abaixo. Governança, permissões, fluxo de issues e PRs não mudam.

**Decisões de 15/12/2026:** (1) o **endereço do site não muda**: não há migração para o Firebase Hosting, que trocaria `netlify.app` por `web.app` (confirmado em 16/12/2026, AB-070); (2) os números de administradores dos grupos de WhatsApp ficam para a entrega da plataforma (até lá, "links disponíveis em breve"); (3) até 29/12/2026 o Netlify está sem créditos: tudo vai só para a `staging` e **não há promoção** para a `main` antes dessa data. Respostas de 15 e 16/12/2026 (detalhes em `docs/PLANEJAMENTO.md`): (4) o Firebase é só o backend e o site fica no Netlify; (5) e-mails, números de contato etc. entram **na entrega final**; (6) Fotos só para moradores; (7) todo evento tem visibilidade ("aberto a todos" ou "só moradores"), escolhida por quem o cria; (8) a mensagem do cadastro avisa que inquilino precisa da autorização do proprietário; (9) o morador vê só as próprias ocorrências e o Espaço Pet é moderado antes de publicar; (10) os projetos Firebase começam na conta da responsável e passam para a da associação antes da entrega final; (11) a responsável é a primeira desenvolvedora e o primeiro administrador será o André; (12) instalar ferramentas (como o Java do emulador) só depois de informar a fonte oficial e receber a permissão da responsável.

**Infraestrutura**
- **Firebase**, plano Blaze com alerta de orçamento; o objetivo é custo zero (tudo dentro das cotas gratuitas). Dois projetos: `staging` (alerta de R$ 10) e `produção` (alerta de R$ 50, avisos em 50%, 90% e 100%). Os alertas são criados pela responsável; o agente fornece o passo a passo.
- **O site continua no Netlify**, no mesmo endereço; o Firebase é só o backend.
- Serviços: Authentication (e-mail e senha), Firestore (`southamerica-east1`), Cloud Storage for Firebase (região dos EUA, para valer a cota gratuita) e App Check com reCAPTCHA.
- **Sem backend próprio:** o site fala direto com o Firebase e a segurança fica nas regras do Firestore e do Storage. FastAPI e Cloud Functions ficam para uma entrega futura, quando algo exigir servidor (e-mail automático, tarefas agendadas, pagamentos).
- **Sem Firebase Hosting.** `netlify.toml`, `noindex` e redirecionamentos não mudam. As variáveis do Firebase mudam por contexto do Netlify: a branch `staging` e as prévias dos PRs usam o projeto de staging; a `main` usa o de produção.

**CI/CD (staging → produção)**
- PR: lint, testes, build, testes das regras no emulador do Firebase e verificações de segurança (Dependabot, CodeQL, `npm audit`, `gitleaks`), com link de prévia: o Deploy Preview do Netlify, ligado ao projeto de staging.
- **Ainda não existe (AB-074):** o pipeline que publica regras e índices. Hoje o CI só testa as regras no emulador; até a AB-074, a publicação das regras é manual e feita pela responsável. O que segue descreve o desenho planejado.
- O GitHub Actions não publica o site (o Netlify publica a `staging` e a `main`); publica só **regras e índices** do Firestore e do Storage: em staging ao mergear na `staging`, com testes de fumaça; em produção só depois da aprovação da responsável no GitHub Environment `production`. A mudança de regra deve ser compatível com a versão anterior do site e vai a produção antes da promoção.
- GitHub Actions autenticado no Google Cloud por Workload Identity Federation, **sem chaves guardadas**, com uma conta de serviço por ambiente e permissões mínimas.
- Staging só com dados fictícios (script de seed); nunca dados reais de moradores.

**MCP para desenvolvimento:** servidor MCP oficial do Firebase no `.mcp.json`, limitado a `auth,firestore,storage` e apontando **só para staging**. No `.claude/settings.json`: leitura liberada, alterações com confirmação, exclusão de dados e qualquer operação em produção negadas. O agente propõe a mudança de permissões e a responsável a aplica.

**Papéis:** morador, administrador e desenvolvedor.
- Administrador: aprova, recusa e exclui moradores; publica no mural; cria eventos, links de reunião, fotos e parceiros; modera pets.
- Desenvolvedor: tudo o que o administrador faz, mais a mudança de papéis.
- O papel e o status ficam em `usuarios/{uid}`, e as regras do Firestore e do Storage consultam esse documento em toda operação. Ninguém altera o próprio papel ou status; sempre existe ao menos um desenvolvedor, criado por script executado pela responsável, nunca pela interface.
- Log de auditoria somente de inclusão: quem aprovou, recusou, excluiu ou mudou o papel de quem, e quando.

**Cadastro e login**
- Campos: os do `docs/PLANEJAMENTO.md` (D1–D18), mais o endereço no bairro e **uma foto** do comprovante de residência. **Sem CPF.** Qualquer outro campo passa pela aprovação da responsável.
- Status `pendente` → `aprovado` ou `recusado`; o pendente só vê a tela "aguardando aprovação".
- Comprovante: ao decidir, o painel apaga o arquivo e grava só "comprovante conferido em [data] por [administrador]"; uma regra de ciclo de vida apaga os de mais de 30 dias; só administradores e desenvolvedores o leem.
- QR code `/cadastro?origem=<identificador>`: a origem é gravada no cadastro e o painel conta os cadastros por origem. A biblioteca de QR code depende de aprovação de dependência.
- O morador pode excluir a própria conta (apaga os dados dele no Firestore e no Storage). Recuperação de senha e verificação de e-mail pelo Firebase Authentication.

**Fotos (para manter custo zero):** a redução é feita no navegador, antes do envio, e descarta os metadados (inclusive a localização). As regras do Storage aceitam só `image/*`, até 2 MB, nos caminhos e nomes fixos. Limites: evento, até 30 fotos (1600 px) mais miniaturas (400 px), enviadas pelo administrador; pet, até 3 (800 px), enviadas por morador aprovado; comprovante, 1 (1200 px), apagado após a decisão.

**Páginas:** as públicas da Entrega 1, exceto os itens com * do desenho, que vão para a área do morador (só aprovados).
- Mural do bairro (página inicial da área): avisos, próximos eventos, links de reunião e atualizações de ocorrências, do mais novo para o mais antigo. **Só administradores publicam**; moradores leem e confirmam presença. Feed no padrão, com a identidade visual da plataforma; não copiar o visual de nenhuma rede social.
- Grupos de WhatsApp com os links reais (pergunta em aberto: quais números de administradores dos grupos aparecem).
- Ocorrências com envio real, acompanhadas pelo administrador num quadro no painel (recebida, em andamento, resolvida).
- Eventos e fotos (galeria enviada pelo administrador). Fotos é só para moradores aprovados. Todo evento tem visibilidade ("aberto a todos" ou "só moradores"), escolhida por quem o cria, Espaço Pet (adoção e perdidos ou encontrados, com fotos) e Faça parte.
- Painel do administrador: cadastros pendentes (com a foto do comprovante), moradores, mural, eventos e fotos, links de reunião, parceiros, quadro de ocorrências, moderação do Espaço Pet, QR codes por origem e log de auditoria. Painel do desenvolvedor: o mesmo, mais a gestão de papéis.

**LGPD:** coletar o mínimo. Política de privacidade publicada antes de abrir o cadastro, dizendo quais dados são coletados e para quê, que fotos e comprovantes ficam temporariamente em servidores fora do Brasil, que o comprovante é apagado após a conferência e como o morador exclui a conta; o agente redige e a responsável aprova. Aceite da política obrigatório no cadastro.

**Fora do escopo:** FastAPI, Cloud Functions, e-mail automático, pagamentos, publicações de moradores no mural e servidor MCP da própria plataforma.

**Ordem sugerida das ondas:** (1) fundação: guia dos projetos e alertas, Workload Identity Federation, ambientes por contexto do Netlify, pipeline de regras e índices staging → produção e MCP em staging; (2) identidade: login, cadastro com QR, papéis, regras com testes no emulador, primeiro desenvolvedor e política de privacidade; (3) painel: aprovação de moradores, log de auditoria e gestão de papéis; (4) área do morador: mural, grupos de WhatsApp, ocorrências com quadro, eventos e fotos, Espaço Pet e Faça parte.

### Entrega 3 (somente roadmap; não implementar)

Ainda não definida pela responsável. Pagamento já foi citado como ideia e está fora do escopo da Entrega 2.

## Regra de início

Na primeira execução, faça somente:
1. Leitura do escopo em `docs/escopo/` e da referência visual em `brand/referencia/`.
2. Inventário do que já existe neste repositório.
3. Requisitos confirmados, hipóteses e lacunas (perguntas para a responsável).
4. Riscos (dados pessoais de moradores e LGPD, links falsos, telefones não verificados, custos de nuvem).
5. Proposta de arquitetura da Entrega 1 na stack já decidida (ver "Stack e dependências"), preparada para a Entrega 2 (Firebase).
6. Issues pequenas **apenas da Entrega 1**, ordenadas por dependência e agrupadas em ondas.
7. Permissões externas, dependências e mudanças de `.claude/settings.json` necessárias para a Entrega 1.

Registre o diagnóstico em `docs/PLANEJAMENTO.md` (sem commit antes da aprovação). Não escreva código, não instale nada, não crie issues/branches/PRs, não consulte sites e não faça alterações remotas antes da aprovação do diagnóstico. Depois da aprovação, o primeiro passo é criar as issues no GitHub e enviar à responsável a lista com os links.

## Governança

- A responsável pelo produto aprova o diagnóstico e o backlog de cada entrega. Ela faz o merge de todos os PRs, e só ela.
- **Issues no GitHub:** depois da aprovação do diagnóstico, o agente cria no GitHub todas as issues da entrega autorizada. Cada issue é uma **tarefa pequena**: um objetivo só, poucos arquivos, revisável em poucos minutos e entregável num PR de no máximo cinco commits. Se uma tarefa não cabe nisso, divida em mais issues.
- Cada issue traz: identificador interno (`AB-XXX`) no título, entrega e onda, objetivo, escopo e fora de escopo, plano técnico curto, arquivos previstos, critérios de aceite, testes previstos e dependências (outras issues). A aprovação do backlog autoriza a execução das issues como estão escritas; se o trabalho exigir sair do escopo da issue, pare e pergunte.
- **Fluxo de cada issue:** branch a partir da `staging` atualizada → implementação → testes, lint e build → revisões independentes de QA e Security → imagem Excalidraw do PR → **abrir o PR já pronto para revisão** (não rascunho), com base `staging` e `Closes #N` → **enviar o link do PR para a responsável** no chat, com um resumo de 2 a 3 linhas e como testar localmente (comando e URL). Depois disso, a issue termina para o agente: o PR fica aberto esperando a revisão, aprovação e merge da responsável.
- Uma issue gera um PR. Cada PR pode ter no máximo cinco commits.
- Execução por ondas: issues de uma mesma onda podem ser feitas em paralelo, cada uma com seu PR a partir da `staging` atualizada e tocando só os próprios arquivos; uma onda só começa depois do merge das issues de que depende. Enquanto espera um merge, o agente pode seguir com outras issues da mesma onda que não dependam dele. Nunca empilhar PRs (base sempre `staging`; só a promoção tem base `main`).
- A numeração real do GitHub é atribuída pelo GitHub; nunca tente forçá-la. Mantenha o identificador interno (`AB-001`, `AB-002`...) e registre o número real da issue e do PR.
- Se a responsável pedir mudanças no PR, faça os ajustes na mesma branch (respeitando o limite de cinco commits) e envie o link de novo.
- Não faça merge, não aprove o próprio PR e não feche issues manualmente: o merge com `Closes #N` fecha a issue.

### Staging e produção (AB-057, decisão da responsável em 14/12/2026)

- A `main` é o **site público** (o Netlify publica a cada merge nela). A `staging` é o **site de teste**: nada vai direto à `main`.
- Os PRs das issues têm base `staging`. Depois do merge, a mudança aparece só no site de teste, onde a responsável confere.
- **Promoção:** quando a responsável decidir que há mudanças suficientes, o agente abre um PR `staging` → `main` ("Promoção: ..."), listando as issues e os PRs incluídos e o que conferir no site de teste. Só a responsável faz o merge, que é um merge normal, sem squash.
- Ajustes pedidos na revisão da promoção são feitos em PR para a `staging`, e a promoção é atualizada.
- **Correção urgente no site público:** só com pedido expresso da responsável, em PR com base `main`; depois, um PR `main` → `staging` para as duas branches não divergirem.
- Se a `main` receber qualquer merge que a `staging` não tenha, o agente abre um PR `main` → `staging` para sincronizar.
- A `main` **não tem proteção de branch**, por decisão da responsável. Os freios são as regras acima: só ela faz merge e o agente nunca faz push para `main` nem para `staging`.
- Vale para o site no Netlify, que continua na Entrega 2. O fluxo de staging e produção do Firebase se encaixa neste: `staging` ↔ projeto Firebase de staging e `main` ↔ projeto de produção (variáveis por contexto do Netlify); as regras e os índices seguem a seção "Entrega 2".

### Autonomia operacional

A aprovação do backlog autoriza todo o trabalho rotineiro de cada issue, sem pedir de novo a cada passo:
- ler, criar e editar arquivos do projeto;
- rodar comandos de desenvolvimento: testes, lint, build, diagnóstico, preview local;
- Git na branch da issue: `status`, `diff`, `log`, criar/trocar branch, `add`, `commit` e `push` (nunca para `main` nem para `staging`);
- criar e atualizar a issue e o PR da issue, e comentar neles;
- gerar documentação, diagramas e imagens, incluindo a imagem Excalidraw do PR.

Continuam exigindo decisão da responsável: o diagnóstico e o backlog de cada entrega, mudanças de escopo, a instalação de qualquer dependência, a criação de contas ou serviços externos (banco, autenticação, nuvem, e-mail), acesso a hosts fora da allowlist e qualquer alteração de permissões. O merge é sempre dela.

Autorização conversacional não substitui permissão técnica: se o sandbox bloquear uma operação aprovada, diagnostique a causa exata e proponha a configuração mínima que a libera, sem contornar o bloqueio.

## Agentes

Delegue quando adequado:
- `product-analyst`: requisitos, histórias, critérios de aceite e priorização das entregas.
- `ux-ui-designer`: experiência, fidelidade à identidade visual, acessibilidade e responsividade.
- `software-architect`: arquitetura, dados e decisões técnicas.
- `frontend-developer`: implementação dentro da stack aprovada.
- `security-engineer`: threat modeling, LGPD, revisão e testes de segurança autorizados.
- `qa-reviewer`: testes e revisão independente.
- `domain-researcher`: pesquisa (ex.: telefones úteis de Tijucas) somente após autorização explícita de acesso externo.

Agentes não podem ampliar permissões, fazer merge ou deploy, nem instalar dependências sem autorização registrada em `PROJECT_STATUS.md`. Não permita edição concorrente dos mesmos arquivos sem isolamento de branches/worktrees e integração planejada.

## Stack e dependências

- **Entrega 1: React**, com a mesma base técnica do `servicos-do-bairro`: Vite, React Router, Vitest + Testing Library, ESLint, fontes via `@fontsource` e pré-renderização das páginas (`scripts/prerender.mjs`). Validação de formulários com `zod`; testes de acessibilidade com `axe-core`. Clean Code e boas práticas. Não trocar a base por preferência.
- **Entrega 2 (roadmap): Firebase, sem backend próprio** (ver "Entrega 2 — escopo aprovado"). Não criar nada de Firebase nem de servidor na Entrega 1, mas manter a camada de dados isolada, sem lógica espalhada pelos componentes, para trocar só os serviços depois.
- Mesmo com a base definida, **cada dependência precisa de autorização** antes de instalar: nome, versão pretendida, mantenedor/origem oficial, documentação oficial, motivo, alternativas nativas, custo, impacto e riscos. Prefira as mesmas versões usadas no `servicos-do-bairro`. Não use bibliotecas de procedência desconhecida.
- O `.claude/settings.json` foi herdado do Velocikart e ajustado em 04/12/2026 (AB-037: `denyRead` específico e push de `feature/*` fora do sandbox): `npm install` pede confirmação, `npx` é negado (use scripts do `package.json`, como `npm test` e `npm run lint`) e a rede do sandbox libera só o GitHub e o `registry.npmjs.org`. Na Entrega 2, as mudanças de `.claude/settings.json` (rede para o Firebase, MCP do Firebase em staging) são propostas pelo agente e aplicadas pela responsável.

## Marca e interface

A identidade visual é a mesma do "Serviços do Bosque", já aprovada. Não reabra a escolha visual nem crie uma direção substituta. A referência está em `brand/referencia/` (copiada do repositório `servicos-do-bairro`, também em React):
- Logo: `BrandLogo.jsx` (ícone da árvore em SVG + "Parque Residencial" + "Bosque da Mata" em texto real) e `favicon.svg`. Usar como está; não deformar, redesenhar, recolorir ou alterar proporções.
- Cores e tokens claro/escuro: `styles.css` (`--color-*`, `--radius`, `--shadow`). Reutilizar os mesmos valores.
- Fontes: Marcellus (texto, peso único, com `font-synthesis-weight: none`) e Cinzel 500/600 (marca). Carregadas via `@fontsource/marcellus` e `@fontsource/cinzel`, como no projeto de referência.

Modo claro e escuro completos, consistentes, acessíveis e responsivos. O site abre **sempre no tema claro**, em qualquer tela e sem olhar a preferência de tema do sistema (decisão da responsável em 14/12/2026, AB-059); o tema escuro continua disponível pelo botão, a escolha manual é persistida e o flash de tema incorreto é evitado (como no `theme-init.js` da referência). Se a implementação exigir mudança material na identidade, explique a razão e peça autorização.

## Qualidade

- Clean Code, simplicidade e legibilidade.
- Nomes: o domínio (dados, textos, campos do negócio) em português; a mecânica do código (`failed`, `active`) em inglês.
- Componentes reutilizáveis apenas quando houver benefício real.
- Validação de formulários no cliente (e no servidor quando existir servidor).
- Erros e estados de carregamento/sucesso acessíveis.
- Sem segredos no frontend ou no repositório.
- Dados pessoais de moradores: coletar o mínimo, controlar acesso por papel e seguir a LGPD.
- Acessibilidade WCAG 2.2 AA como meta.
- Semântica e performance (o site não deve ser indexado; ver Entrega 1).
- Testes proporcionais ao risco e ao comportamento alterado.

## Git e PR

- Branch por issue (`feature/AB-XXX-descricao-curta`), criada a partir da `staging`; o PR da issue tem base `staging`.
- Commits Conventional Commits, no máximo cinco por PR.
- Não reescrever histórico compartilhado. Não usar `git push --force`.
- Não fazer merge, squash merge, rebase merge ou auto-merge.
- PR deve conter issue relacionada, entrega, escopo, critérios de aceite, testes, segurança, screenshots reais (quando houver mudança visual) e a imagem Excalidraw consolidada do PR.
- PR aberto pronto para revisão, com o link enviado à responsável; permanece aberto até ela aprovar e fazer o merge.

## Excalidraw: uma imagem consolidada por PR

1. Concluir todas as alterações da issue e fazer os commits (até cinco).
2. Rodar os testes e as revisões de QA e Security.
3. Só então gerar **uma única** imagem Excalidraw do resultado final da issue: `docs/excalidraw/AB-XXX.excalidraw` e a exportação `docs/excalidraw/AB-XXX.png`. O `.excalidraw` corresponde exatamente à imagem. (O PNG é gerado pelo script próprio `scripts/excalidraw-to-png.mjs`, criado na AB-003.)
4. Versionar os dois arquivos no último commit do PR e incluir a imagem na descrição do PR.
5. Não criar imagens intermediárias nem uma imagem por commit.

Só afirmar que a imagem aparece inline se o GitHub realmente a renderizar; caso contrário, usar link para o PNG e dizer isso.

## GitHub remoto e publicação de PRs

A rede do sandbox permite somente hosts do GitHub e o `registry.npmjs.org` (`.claude/settings.json`). Dentro da issue autorizada, push da branch de trabalho, criação/atualização da issue e do PR e comentários são rotina. Antes do push, confirme remoto, branch e estado do Git. Nunca faça push para `main`, `staging` ou outra branch protegida, nunca use force push e nunca apague branches remotas. Se a autenticação ou a rede falhar, pare e informe o bloqueio com o diagnóstico; não tente contornar o sandbox.

## Segurança e ferramentas

- Não tentar contornar sandbox, rede, autenticação ou permissões.
- Não repetir comandos fora do sandbox após bloqueio; a liberação é técnica (configuração), decidida pela responsável.
- Não acessar arquivos pessoais, credenciais, tokens, `.env` ou dados reais de moradores.
- Não executar testes ofensivos contra terceiros.
- Não acessar a internet sem autorização específica para objetivo e hosts. A única autorização vigente é a pesquisa de telefones e feriados descrita na Entrega 1.
- Não fazer deploy nem alterar DNS/domínios.

## Status obrigatório

Cada PR registra o próprio andamento em `docs/status/AB-XXX.md`. O Tech Lead consolida `PROJECT_STATUS.md` uma vez por onda, com: entrega atual, sequência interna e estado das issues, autorização recebida, branches e PRs, commits por PR, validação local, testes, achados de segurança, dependências e acessos externos aguardando aprovação, riscos e prazo estimado.

## Primeira resposta

Ao iniciar, informe que leu as regras e apresente o diagnóstico inicial solicitado. Não comece implementação por iniciativa própria.
