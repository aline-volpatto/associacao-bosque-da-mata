# Plano no Spark: o que dá para fazer sem o Cloud Storage

**Situação em 30/12/2026.** Os dois projetos existem no plano **Spark** (grátis): `associacao-bmbf-staging` e `associacao-bmbf`. Authentication (e-mail/senha) e Firestore (`southamerica-east1`) estão ligados. O **Cloud Storage não está ativo**, e para ativá-lo o projeto precisa ir para o plano **Blaze** (com cartão; o uso dentro da cota gratuita continua sem cobrança, e os alertas de orçamento do `GUIA-PROJETOS.md` protegem de surpresa).

**Decisão da responsável (registrada em 01/01/2027):** ficar no plano Spark até tudo estar operacional em produção; o Blaze só entra quando não houver outra saída. Por isso o workflow `regras-staging.yml` (AB-074) publica só regras e índices do Firestore, nunca o `storage.rules`.

## Consequência mais importante

A decisão da responsável é: **o comprovante é obrigatório; sem comprovante não há cadastro**. Como o comprovante é um arquivo no Storage, o **cadastro real (AB-082) e a aprovação (AB-091) não podem ser concluídos no Spark**. Sem elas, nenhum morador chega a existir, e o restante da área logada só pode ser testado com dados de teste.

## Issues bloqueadas pelo Storage (label `bloqueada-storage`)

| Issue | O que precisa do Storage |
|---|---|
| #151 AB-082 Cadastro real | enviar a foto do comprovante (obrigatória) |
| #160 AB-091 Aprovar ou recusar | conferir a existência do comprovante e apagá-lo |
| #170 AB-101 Fotos de evento | upload e galeria |
| #172 AB-103 Espaço Pet real, com fotos | fotos dos pets |
| #173 AB-104 Moderação do Espaço Pet | depende da AB-103 |
| #158 AB-089 Ciclo de vida de 30 dias | regra do bucket |
| #157 AB-088 Excluir a própria conta | a parte que apaga arquivos (o resto funciona) |
| #167 AB-098 Ocorrências: envio real | fotos (até 3); o texto funciona |
| #154 AB-085 App Check | a parte de exigir nas regras do Storage (Firestore funciona) |
| #200 AB-118 Política de privacidade | espera a AB-082 |

As regras do Storage (`storage.rules`) já estão prontas e testadas no emulador. O que fica parado é **publicá-las**: sem bucket, o workflow de publicação (AB-074/076) deve publicar **só Firestore** (`--only firestore:rules,firestore:indexes`) até o Storage existir.

## Ordem sugerida para seguir no Spark

1. **AB-074/AB-076/AB-077:** WIF e publicação das regras e índices **do Firestore**; teste de fumaça.
2. **AB-081:** guarda de build de produção, verificação do CSP e **login real** (Authentication).
3. **AB-083:** "Aguardando aprovação", verificação de e-mail e recuperação de senha.
4. **AB-084:** primeiro desenvolvedor (pelo console, ver `PEDIDO-FIREBASE-ADMIN.md`).
5. **AB-090, AB-092, AB-093, AB-094, AB-096:** painel e rotas por papel, auditoria, lista de moradores, papéis, Tela 3.
6. **AB-097, AB-099, AB-100, AB-102, AB-105 a AB-107, AB-086, AB-095:** mural, quadro de ocorrências, eventos, presença, grupos, Faça parte, parceiros, QR. Nada disso precisa de arquivo.
7. **AB-087:** seed com dados fictícios (sem imagens).

Quando o Blaze for ligado (decisão da responsável), voltam, nesta ordem: ativar o Storage e publicar `storage.rules` → AB-082 → AB-091 → AB-118 → AB-098 (fotos) → AB-101 → AB-103 → AB-104 → AB-088 e AB-089 → AB-085 completo → AB-108 (validação final).

## Uma decisão que destrava o cadastro antes da hora

O Blaze é **por projeto**. Ligar só o **staging** no Blaze permite desenvolver e testar o cadastro com comprovante agora, enquanto a produção continua no Spark até o lançamento. Isso tem custo zero dentro da cota, mas exige o cartão e os alertas de orçamento (R$ 10) do guia. A produção só precisa do Blaze quando o cadastro real for ao ar.

## O que vale ser confirmado no console do Firebase

- Que o Storage realmente exige o Blaze nestes projetos (foi o que o console informou à responsável).
- Que o nível gratuito do Storage continua valendo para a região escolhida (`US-CENTRAL1`, `US-EAST1` ou `US-WEST1`): **a confirmar** na página de preços do Firebase antes de ligar.
