import {
  PASSWORD_RULE,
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

const messageOf = (schema, value) => schema.safeParse(value).error?.issues[0].message;

describe('onlyDigits', () => {
  it('remove máscara e trata vazio', () => {
    expect(onlyDigits('(48) 99999-0000')).toBe('48999990000');
    expect(onlyDigits(undefined)).toBe('');
  });
});

describe('isValidCpf (H6)', () => {
  it('aceita CPF válido com e sem máscara', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('52998224725')).toBe(true);
    expect(isValidCpf('111.444.777-35')).toBe(true);
  });

  it('aceita CPF cujo primeiro dígito verificador vem do resto 10 (vira 0)', () => {
    // 100.000.001: soma 12, (12 × 10) mod 11 = 10, então o primeiro dígito é 0; o segundo dá 8.
    expect(isValidCpf('100.000.001-08')).toBe(true);
    expect(isValidCpf('100.000.001-18')).toBe(false);
  });

  it('rejeita dígitos verificadores errados', () => {
    expect(isValidCpf('529.982.247-26')).toBe(false);
    expect(isValidCpf('529.982.247-15')).toBe(false);
  });

  it('rejeita sequências repetidas, mesmo com dígitos que "fecham" a conta', () => {
    for (let d = 0; d <= 9; d += 1) {
      expect(isValidCpf(String(d).repeat(11))).toBe(false);
    }
    expect(isValidCpf('111.111.111-11')).toBe(false);
  });

  it('rejeita tamanho errado e vazio', () => {
    expect(isValidCpf('5299822472')).toBe(false);
    expect(isValidCpf('529982247250')).toBe(false);
    expect(isValidCpf('')).toBe(false);
    expect(isValidCpf(null)).toBe(false);
  });
});

describe('cpfField', () => {
  it('devolve só os dígitos quando válido', () => {
    expect(cpfField.parse(' 529.982.247-25 ')).toBe('52998224725');
  });

  it('dá mensagens diferentes para vazio, tamanho e dígito errado', () => {
    expect(messageOf(cpfField, '')).toBe('Preencha o CPF.');
    expect(messageOf(cpfField, '123.456')).toMatch(/11 dígitos/);
    expect(messageOf(cpfField, '529.982.247-26')).toBe('CPF inválido. Confira os números digitados.');
    expect(messageOf(cpfField, '000.000.000-00')).toBe('CPF inválido. Confira os números digitados.');
  });
});

describe('isValidPhone (H6)', () => {
  it('aceita celular com 11 dígitos e fixo com 10, com ou sem máscara', () => {
    expect(isValidPhone('(48) 99999-0000')).toBe(true);
    expect(isValidPhone('48999990000')).toBe(true);
    expect(isValidPhone('(48) 3263-0000')).toBe(true);
    expect(isValidPhone('4832630000')).toBe(true);
  });

  it('rejeita telefone sem DDD ou com DDD inválido', () => {
    expect(isValidPhone('99999-0000')).toBe(false);
    expect(isValidPhone('(01) 99999-0000')).toBe(false);
    expect(isValidPhone('(40) 99999-0000')).toBe(false);
  });

  it('rejeita celular sem o 9 e fixo começando por número inválido', () => {
    expect(isValidPhone('(48) 89999-0000')).toBe(false);
    expect(isValidPhone('(48) 9263-0000')).toBe(false);
  });

  it('rejeita tamanhos errados', () => {
    expect(isValidPhone('48999990')).toBe(false);
    expect(isValidPhone('489999900001')).toBe(false);
    expect(isValidPhone('')).toBe(false);
  });
});

describe('phoneField', () => {
  it('devolve só os dígitos e explica o formato quando inválido', () => {
    expect(phoneField.parse('(48) 3263-0000')).toBe('4832630000');
    expect(messageOf(phoneField, '')).toBe('Preencha o telefone.');
    expect(messageOf(phoneField, '1234')).toMatch(/com DDD.*\(48\) 99999-0000/);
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
  it('aceita senha com 8 caracteres, letra e número', () => {
    expect(newPasswordField.safeParse('bosque26').success).toBe(true);
    expect(newPasswordField.safeParse('Árvore 2026!').success).toBe(true);
  });

  it('pede a senha quando vazia e explica a regra nos demais casos', () => {
    expect(messageOf(newPasswordField, '')).toBe('Crie uma senha.');
    expect(messageOf(newPasswordField, 'abc12')).toBe(PASSWORD_RULE);
    expect(messageOf(newPasswordField, 'semnumeros')).toBe(PASSWORD_RULE);
    expect(messageOf(newPasswordField, '12345678')).toBe(PASSWORD_RULE);
    expect(messageOf(newPasswordField, `a1${'x'.repeat(127)}`)).toBe(PASSWORD_RULE);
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
