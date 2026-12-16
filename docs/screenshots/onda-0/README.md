# Validação da Onda 0 — site de teste (`staging`), 15/12/2026

Chrome real (headless, via DevTools Protocol) no site de teste publicado no Netlify, com o commit de merge do PR #128. Cada resultado bruto está nos `.json` desta pasta.

## Resumo
| Issue | PR | Resultado |
|---|---|---|
| AB-062 · Natal passado | #126 | Passou |
| AB-049 · Senha forte | #127 | Passou |
| AB-050 · Telefone (sem CPF) | #128 | Passou |
| AB-063 · Evidência da Entrega 1 | #125 | Passou (arquivos presentes na `staging`) |
| Regressão | — | 76 combinações: 0 violações do axe, 0 erros ou avisos de console, sem rolagem horizontal de 320 a 1920 px |

## AB-062 — Evento realizado
- O selo "Evento realizado" aparece nas 4 combinações (celular e computador, claro e escuro); não há botão de presença; axe 0 violações. Prints em `eventos/`.
- Fotos continua dizendo "As fotos estarão disponíveis após o evento." (`fotos/`).
- Calendário: o dia 13/12 aparece como "evento"; clicar nele leva a `/eventos#natal-do-bosque-2026` (celular e computador). Prints em `calendario/`.

## AB-049 — Senha forte (`cadastro/senha-*.jpg`)
| Senha | Resultado |
|---|---|
| 7 caracteres | Erro: "pelo menos 8 caracteres; você digitou 7" |
| `Abcdefg!` (8) | Aceita |
| 16 caracteres | Aceita |
| 17 caracteres | Erro: "no máximo 16 caracteres; você digitou 17" |
| sem maiúscula, sem minúscula, sem caractere especial | Erro diz o que falta |
| 20 digitados | O campo mantém os 20 (não corta), e o erro informa o tamanho |

A dica com a regra aparece antes do campo, e o erro vem em vermelho com `aria-invalid`. Número não é exigido.

## AB-050 — Telefone (`cadastro/telefone-*.jpg`)
- Digitar `48999990000` → `(48) 99999-0000`; `4833334444` → `(48) 3333-4444`; letras são ignoradas.
- Colar `(48) 99999-0000`, `+55 48 99999-0000` ou `48999990000` → `(48) 99999-0000`.
- Apagar no meio: o número é reformatado (de celular para fixo ao sobrar 10 dígitos) e o cursor fica junto do ponto de edição.
- Telefone incompleto ao enviar: erro com `aria-invalid` e a orientação do formato.
- O campo tem `inputmode="numeric"`. O CPF não foi alterado.
- O campo de senha do login não mudou (sem `maxlength`).

## Não verificado
Teclado de celular real, leitor de tela, Safari e Firefox.

## Correção de 16/12/2026 — tema escuro
Desde a AB-059 o site abre sempre no tema claro e **ignora a preferência do sistema**. O roteiro desta validação emulava justamente a preferência do sistema para o "escuro", então os casos "escuro" de 15/12 (e os de 14/12 na Entrega 1) **repetiram o tema claro**. Os prints `eventos/*-dark.jpg` e `fotos/computador-escuro.jpg` desta pasta foram **substituídos** por prints do tema escuro de verdade, e `resultado-regressao-76.json` foi refeito.

**Revalidação em 16/12/2026 no site de teste:** 19 páginas × celular e computador × claro e escuro (76 combinações), com o escuro escolhido pela mesma chave que o botão grava (`tema=escuro`): **38 de 38 casos escuros e 38 de 38 claros** com o tema certo aplicado, **0 violações do axe com contraste medido** e 0 avisos ou erros de console. Os demais resultados desta pasta (máscara de telefone, senha, Calendário) não dependem do tema.
