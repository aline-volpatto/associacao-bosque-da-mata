# Política de segurança

## Como relatar uma vulnerabilidade

Não abra uma issue pública nem um PR com os detalhes. Use o **relato privado de vulnerabilidades do GitHub**:

1. Abra a aba **Security** do repositório `aline-volpatto/associacao-bosque-da-mata`.
2. Clique em **Report a vulnerability** (Relatar uma vulnerabilidade).
3. Descreva o problema, como reproduzir e o impacto. Não inclua dados reais de moradores.

Para o botão existir, quem administra o repositório precisa ligar o recurso uma vez: **Settings > Code security** (Segurança do código) > **Private vulnerability reporting** > **Enable**. Sem isso, o relato privado não funciona.

O relato fica visível só para a responsável pelo projeto. Se o botão não aparecer, avise a responsável pelos canais da associação, sem detalhar o problema em público.

## O que vale como vulnerabilidade

Acesso indevido a dados de moradores, falha nas regras do Firestore ou do Storage, segredo exposto no repositório, ou qualquer forma de burlar login, aprovação ou papéis.

## Verificações automáticas

O repositório usa CodeQL (semanal e a cada PR), gitleaks (segredos no histórico do PR), `npm audit` e Dependabot.

## Versões

O projeto não tem versões antigas mantidas: vale o que está na branch `main`.
