// Regra ÚNICA de identificador de profissional (e de qualquer slug que vire pasta no build).
// Usada pelo validador do runtime (professionals.js) e pelo pré-renderizador (scripts/prerender.mjs):
// um id aceito num é aceito no outro. Sem imports, para o Node ler este arquivo direto.
//
// Letras minúsculas, números e hífens (sem hífen no começo, no fim ou duplicado), 1 a 36
// caracteres. Maiúsculas e "_" ficam de fora de propósito: o id vira nome de pasta e de URL,
// e "A1" e "a1" colidiriam em sistemas de arquivos que ignoram maiúsculas.
export const ID_MAX_LENGTH = 36;
export const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Verdadeiro se `value` é um id/slug seguro (texto que casa com ID_PATTERN e cabe em ID_MAX_LENGTH). */
export function isValidId(value) {
  return typeof value === 'string' && value.length <= ID_MAX_LENGTH && ID_PATTERN.test(value);
}
