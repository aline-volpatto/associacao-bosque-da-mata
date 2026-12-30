import { z } from 'zod';

/**
 * Regras de campo reutilizáveis, com mensagens em português.
 * Cada regra recebe textos já pensados para quem preenche o formulário:
 * dizem o que está errado e como corrigir.
 */

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

/** Remove tudo o que não for dígito (aceita entrada com ou sem máscara). */
export function onlyDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

/**
 * CPF pelos dígitos verificadores (H6). Aceita "000.000.000-00" (com máscara) ou só os 11 dígitos.
 * Rejeita tamanho diferente de 11 e sequências repetidas (ex.: 111.111.111-11).
 */
export function isValidCpf(value) {
  const digits = onlyDigits(value);
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;

  const checkDigit = (length) => {
    let sum = 0;
    for (let i = 0; i < length; i += 1) {
      sum += Number(digits[i]) * (length + 1 - i);
    }
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  return checkDigit(9) === Number(digits[9]) && checkDigit(10) === Number(digits[10]);
}

/**
 * Telefone brasileiro com DDD (H6): fixo com 10 dígitos ou celular com 11 (começando por 9).
 * Aceita máscara: "(00) 0000-0000" ou "(00) 00000-0000".
 */
export function isValidPhone(value) {
  const digits = onlyDigits(value);
  const ddd = digits.slice(0, 2);
  if (!/^[1-9][1-9]$/.test(ddd)) return false;
  if (digits.length === 10) return /^[2-5]/.test(digits[2]);
  if (digits.length === 11) return digits[2] === '9';
  return false;
}

/** Texto obrigatório, sem espaços nas pontas, com limites de tamanho. */
export function requiredText(label, { min = 1, max = 200 } = {}) {
  const empty = `Preencha ${label}.`;
  return z
    .string({ error: empty })
    .trim()
    .min(1, empty)
    .min(min, `${capitalize(label)} precisa ter pelo menos ${min} caracteres.`)
    .max(max, `${capitalize(label)} pode ter no máximo ${max} caracteres.`);
}

/** Texto opcional com limite de tamanho; ausente vira string vazia. */
export function optionalText(label, { max = 200 } = {}) {
  return z
    .string()
    .trim()
    .max(max, `${capitalize(label)} pode ter no máximo ${max} caracteres.`)
    .optional()
    .default('');
}

/** Nome de pessoa: letras (com acento), espaços, apóstrofo, ponto e hífen. */
export const nameField = requiredText('o nome', { min: 3, max: 100 }).regex(
  /^\p{L}[\p{L}\s'.-]*$/u,
  'O nome pode ter apenas letras, espaços, apóstrofo, ponto e hífen.',
);

export const emailField = z
  .string({ error: 'Preencha o e-mail.' })
  .trim()
  .min(1, 'Preencha o e-mail.')
  .max(254, 'O e-mail pode ter no máximo 254 caracteres.')
  .pipe(z.email('Digite um e-mail válido, no formato nome@exemplo.com.'));

/** Senha nova (cadastro): 8 a 16 caracteres, com maiúscula, minúscula e especial. */
export const NEW_PASSWORD_MAX = 16;

export const PASSWORD_RULE = `A senha precisa ter de ${PASSWORD_MIN} a ${NEW_PASSWORD_MAX} caracteres, com pelo menos uma letra maiúscula, uma minúscula e um caractere especial (como ! @ # $ ?).`;

const PASSWORD_REQUIREMENTS = [
  { missing: 'uma letra maiúscula', met: (value) => /\p{Lu}/u.test(value) },
  { missing: 'uma letra minúscula', met: (value) => /\p{Ll}/u.test(value) },
  { missing: 'um caractere especial (como ! @ # $ ?)', met: (value) => /[^\p{L}\p{N}\s]/u.test(value) },
];

function joinWithE(items) {
  return items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items.at(-1)}` : items[0];
}

/** Diz o que falta na senha, sem cortar o que foi digitado. */
function passwordProblem(value) {
  if (value.length < PASSWORD_MIN) {
    return `A senha precisa ter pelo menos ${PASSWORD_MIN} caracteres; você digitou ${value.length}.`;
  }
  if (value.length > NEW_PASSWORD_MAX) {
    return `A senha pode ter no máximo ${NEW_PASSWORD_MAX} caracteres; você digitou ${value.length}.`;
  }
  const missing = PASSWORD_REQUIREMENTS.filter((rule) => !rule.met(value)).map((rule) => rule.missing);
  return missing.length ? `Faltou na senha: ${joinWithE(missing)}.` : null;
}

export const newPasswordField = z
  .string({ error: 'Crie uma senha.' })
  .min(1, 'Crie uma senha.')
  .superRefine((value, ctx) => {
    const message = passwordProblem(value);
    if (message) ctx.addIssue({ code: 'custom', message });
  });

/** Senha no login: só exige o preenchimento (não revela a regra de criação). */
export const loginPasswordField = z
  .string({ error: 'Preencha a senha.' })
  .min(1, 'Preencha a senha.')
  .max(PASSWORD_MAX, `A senha pode ter no máximo ${PASSWORD_MAX} caracteres.`);

const PHONE_HINT =
  'Digite o telefone com DDD e sem o +55: 10 dígitos para fixo ou 11 para celular, no formato (00) 00000-0000.';

export const phoneField = z
  .string({ error: 'Preencha o telefone.' })
  .trim()
  .min(1, 'Preencha o telefone.')
  .max(20, PHONE_HINT)
  .refine(isValidPhone, PHONE_HINT)
  .transform(onlyDigits);

const CPF_LENGTH_HINT = 'O CPF precisa ter 11 dígitos, no formato 000.000.000-00.';

export const cpfField = z
  .string({ error: 'Preencha o CPF.' })
  .trim()
  .min(1, 'Preencha o CPF.')
  .max(14, CPF_LENGTH_HINT)
  .refine((value) => onlyDigits(value).length === 11, CPF_LENGTH_HINT)
  .refine(isValidCpf, 'CPF inválido. Confira os números digitados.')
  .transform(onlyDigits);

/**
 * Escolha única entre opções `{ value, label }`.
 * A mensagem cobre vazio e valor fora da lista.
 */
export function choiceField(options, message) {
  const values = options.map((option) => option.value);
  return z.enum(values, { error: message });
}

/**
 * Escolha múltipla entre opções `{ value, label }`: pelo menos uma marcada,
 * no máximo todas e sem repetição.
 */
export function multiChoiceField(options, message) {
  return z
    .array(choiceField(options, message), { error: message })
    .min(1, message)
    .max(options.length, message)
    .refine((values) => new Set(values).size === values.length, message);
}

/** Caixa de seleção opcional (ex.: "quero ser voluntário"). */
export const optionalCheckbox = z.boolean().optional().default(false);

/** Aceite da política de privacidade: obrigatório, só vale marcado (AB-080). */
export const aceitePoliticaField = z.boolean().refine((accepted) => accepted === true, {
  message: 'Marque a caixa para aceitar a política de privacidade.',
});

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
