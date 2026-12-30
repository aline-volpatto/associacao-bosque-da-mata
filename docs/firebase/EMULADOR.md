# Emulador do Firebase e testes das regras (AB-073)

## Como funciona

- `firebase.json` configura só os emuladores (Auth 9099, Firestore 8080, Storage 9199, UI 4000), todos em `127.0.0.1`. Não há projeto real: os testes usam o projeto fictício `demo-bosque` (prefixo `demo-`, que o emulador nunca liga a um projeto de verdade) e não existe `.firebaserc`.
- As regras iniciais (`firestore.rules` e `storage.rules`) **negam tudo** (`allow read, write: if false;`). As regras reais entram nas issues AB-078 e AB-079.
- Os testes ficam em `src/regras-test/` e usam `@firebase/rules-unit-testing`. Eles têm configuração própria (`vitest.regras.config.js`) e são **excluídos** do `npm test` e do `npm run check`.
- Scripts: `npm run test:regras` (sobe Firestore e Storage, roda os testes e desliga) e `npm run emuladores` (sobe Auth, Firestore e Storage e deixa ligados).

## Roda só no CI

O emulador do Firestore precisa de Java 21 e **não há Java neste Mac** (decisão da responsável em 16/12/2026). Por isso `npm run test:regras` **não funciona localmente** e ninguém deve instalar Java por conta própria. O workflow `.github/workflows/regras.yml` roda a cada PR e a cada push na `staging`, com `actions/setup-java` (Temurin 21, fixado por SHA), `permissions: contents: read`, sem segredos e sem `id-token`.

## Como ler o resultado

No PR, a verificação **Regras do Firebase / Regras no emulador** aparece junto com o CI. Verde: todas as regras se comportaram como os testes esperam. Vermelho: abra o job, veja o passo `npm run test:regras`; o Vitest mostra qual teste falhou e a mensagem do emulador (por exemplo, erro de sintaxe na regra). O ciclo é mais lento que o local: cada ajuste exige novo push.

## Se um dia precisar rodar local

O agente deve **pedir permissão de novo** à responsável, informando a fonte oficial do Java, antes de instalar qualquer coisa.
