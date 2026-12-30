import {
  cpfField,
  emailField,
  isValidCpf,
  isValidPhone,
  nameField,
  newPasswordField,
  onlyDigits,
  optionalText,
  phoneField,
  requiredText,
} from './rules.js';
import { maskCpf, syntheticCpf, withWrongCheckDigit } from '../../test/cpf.js';

const messageOf = (schema, value) => schema.safeParse(value).error?.issues[0].message;

describe('onlyDigits', () => {
  it('remove máscara e trata vazio', () => {
    expect(onlyDigits('(48) 99999-0000')).toBe('48999990000');
    expect(onlyDigits(undefined)).toBe('');
  });
});

// CPFs sintéticos: gerados no próprio teste a partir de bases arbitrárias, com os
// dígitos verificadores calculados. Não são documentos de pessoas.
const CPF_A = syntheticCpf('123456789');
const CPF_B = syntheticCpf('987654321');
// Base cuja primeira soma dá resto 10, para cobrir o dígito que vira 0.
const CPF_RESTO_10 = syntheticCpf('100000001');

describe('isValidCpf (H6)', () => {
  it('aceita CPF válido com e sem máscara', () => {
    expect(isValidCpf(maskCpf(CPF_A))).toBe(true);
    expect(isValidCpf(CPF_A)).toBe(true);
    expect(isValidCpf(maskCpf(CPF_B))).toBe(true);
  });

  it('aceita CPF cujo primeiro dígito verificador vem do resto 10 (vira 0)', () => {
    expect(CPF_RESTO_10[9]).toBe('0');
    expect(isValidCpf(CPF_RESTO_10)).toBe(true);
  });

  it('rejeita dígitos verificadores errados', () => {
    expect(isValidCpf(withWrongCheckDigit(CPF_A))).toBe(false);
    const firstWrong = CPF_A.slice(0, 9) + String((Number(CPF_A[9]) + 1) % 10) + CPF_A[10];
    expect(isValidCpf(firstWrong)).toBe(false);
  });

  it('rejeita sequências repetidas, mesmo com dígitos que "fecham" a conta', () => {
    for (let d = 0; d <= 9; d += 1) {
      expect(isValidCpf(String(d).repeat(11))).toBe(false);
    }
    expect(isValidCpf('111.111.111-11')).toBe(false);
  });

  it('rejeita tamanho errado e vazio', () => {
    expect(isValidCpf(CPF_A.slice(0, 10))).toBe(false);
    expect(isValidCpf(`${CPF_A}0`)).toBe(false);
    expect(isValidCpf('')).toBe(false);
    expect(isValidCpf(null)).toBe(false);
  });
});

describe('cpfField', () => {
  it('devolve só os dígitos quando válido', () => {
    expect(cpfField.parse(` ${maskCpf(CPF_A)} `)).toBe(CPF_A);
  });

  it('dá mensagens diferentes para vazio, tamanho e dígito errado', () => {
    expect(messageOf(cpfField, '')).toBe('Preencha o CPF.');
    expect(messageOf(cpfField, '123.456')).toBe('O CPF precisa ter 11 dígitos, no formato 000.000.000-00.');
    expect(messageOf(cpfField, '1'.repeat(15))).toMatch(/11 dígitos/);
    expect(messageOf(cpfField, withWrongCheckDigit(CPF_A))).toBe('CPF inválido. Confira os números digitados.');
    expect(messageOf(cpfField, '000.000.000-00')).toBe('CPF inválido. Confira os números digitados.');
  });
});

describe('isValidPhone (H6)', () => {
  it('aceita celular com 11 dígitos e fixo com 10, com ou sem máscara', () => {
    expect(isValidPhone('(48) 99999-0000')).toBe(true);
    expect(isValidPhone('48999990000')).toBe(true);
    expect(isValidPhone('(48) 3000-0000')).toBe(true);
    expect(isValidPhone('4830000000')).toBe(true);
  });

  it('rejeita telefone sem DDD ou com DDD inválido', () => {
    expect(isValidPhone('99999-0000')).toBe(false);
    expect(isValidPhone('(01) 99999-0000')).toBe(false);
    expect(isValidPhone('(40) 99999-0000')).toBe(false);
  });

  it('rejeita celular sem o 9 e fixo começando por número inválido', () => {
    expect(isValidPhone('(48) 89999-0000')).toBe(false);
    expect(isValidPhone('(48) 9000-0000')).toBe(false);
  });

  it('rejeita tamanhos errados', () => {
    expect(isValidPhone('48999990')).toBe(false);
    expect(isValidPhone('489999900001')).toBe(false);
    expect(isValidPhone('')).toBe(false);
  });
});

describe('phoneField', () => {
  it('devolve só os dígitos e explica o formato quando inválido', () => {
    expect(phoneField.parse('(48) 3000-0000')).toBe('4830000000');
    expect(messageOf(phoneField, '')).toBe('Preencha o telefone.');
    expect(messageOf(phoneField, '1234')).toMatch(/com DDD e sem o \+55.*\(00\) 00000-0000/);
    expect(messageOf(phoneField, '9'.repeat(21))).toMatch(/com DDD/);
  });
});

describe('emailField', () => {
  it('aceita e-mail válido sem espaços nas pontas', () => {
    expect(emailField.parse('  morador@exemplo.com ')).toBe('morador@exemplo.com');
  });

  it('rejeita vazio, sem arroba, sem domínio e longo demais', () => {
    expect(messageOf(emailField, '')).toBe('Preencha o e-mail.');
    expect(messageOf(emailField, 'morador.exemplo.com')).toMatch(/e-mail válido/);
    expect(messageOf(emailField, 'morador@exemplo')).toMatch(/e-mail válido/);
    expect(messageOf(emailField, `${'a'.repeat(250)}@x.com`)).toMatch(/no máximo 254/);
  });
});

describe('newPasswordField', () => {
  const pad = (start, length) => start + 'x'.repeat(length - start.length);

  it('aceita senhas válidas, sem exigir número', () => {
    expect(newPasswordField.safeParse('Bosque!a').success).toBe(true);
    expect(newPasswordField.safeParse('Árvore da Mata!').success).toBe(true);
  });

  it('respeita os limites de 8 e 16 caracteres', () => {
    expect(messageOf(newPasswordField, pad('Ab!', 7))).toMatch(/pelo menos 8 caracteres; você digitou 7/);
    expect(newPasswordField.safeParse(pad('Ab!', 8)).success).toBe(true);
    expect(newPasswordField.safeParse(pad('Ab!', 16)).success).toBe(true);
    expect(messageOf(newPasswordField, pad('Ab!', 17))).toMatch(/no máximo 16 caracteres; você digitou 17/);
  });

  it('pede a senha quando vazia', () => {
    expect(messageOf(newPasswordField, '')).toBe('Crie uma senha.');
  });

  it('diz o que falta: maiúscula, minúscula e caractere especial', () => {
    expect(messageOf(newPasswordField, 'bosque!!')).toBe('Faltou na senha: uma letra maiúscula.');
    expect(messageOf(newPasswordField, 'BOSQUE!!')).toBe('Faltou na senha: uma letra minúscula.');
    expect(messageOf(newPasswordField, 'Bosque12')).toBe(
      'Faltou na senha: um caractere especial (como ! @ # $ ?).',
    );
    expect(messageOf(newPasswordField, '12345678')).toBe(
      'Faltou na senha: uma letra maiúscula, uma letra minúscula e um caractere especial (como ! @ # $ ?).',
    );
  });

  it('não conta espaço nem número como caractere especial', () => {
    expect(messageOf(newPasswordField, 'Bosque da 26')).toMatch(/caractere especial/);
  });
});

describe('nameField', () => {
  it('aceita nomes com acento, apóstrofo e hífen', () => {
    expect(nameField.safeParse("Ana-Lúcia D'Ávila").success).toBe(true);
  });

  it('rejeita nome curto, com números ou símbolos', () => {
    expect(messageOf(nameField, 'Al')).toBe('O nome precisa ter pelo menos 3 caracteres.');
    expect(messageOf(nameField, 'Ana 3')).toMatch(/apenas letras/);
    expect(messageOf(nameField, '<script>')).toMatch(/apenas letras/);
  });
});

describe('requiredText e optionalText', () => {
  const relato = requiredText('o relato', { min: 10, max: 20 });

  it('apara espaços e trata só-espaços como vazio', () => {
    expect(relato.parse('  relato válido  ')).toBe('relato válido');
    expect(messageOf(relato, '     ')).toBe('Preencha o relato.');
    expect(messageOf(relato, undefined)).toBe('Preencha o relato.');
  });

  it('informa os limites de tamanho', () => {
    expect(messageOf(relato, 'curto')).toBe('O relato precisa ter pelo menos 10 caracteres.');
    expect(messageOf(relato, 'x'.repeat(21))).toBe('O relato pode ter no máximo 20 caracteres.');
  });

  it('texto opcional vira vazio quando ausente e respeita o máximo', () => {
    const referencia = optionalText('a referência', { max: 5 });
    expect(referencia.parse(undefined)).toBe('');
    expect(messageOf(referencia, 'longo demais')).toBe('A referência pode ter no máximo 5 caracteres.');
  });
});
