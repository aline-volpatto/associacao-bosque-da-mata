/**
 * Só para testes: gera CPFs sintéticos a partir de 9 dígitos quaisquer,
 * calculando os dígitos verificadores. Assim nenhum teste carrega um CPF real.
 * O cálculo é escrito aqui de forma independente da função testada.
 */
export function syntheticCpf(base9) {
  const digits = base9.split('').map(Number);
  for (const weightStart of [10, 11]) {
    const sum = digits.reduce((acc, digit, index) => acc + digit * (weightStart - index), 0);
    const rest = (sum * 10) % 11;
    digits.push(rest === 10 ? 0 : rest);
  }
  return digits.join('');
}

/** Aplica a máscara 000.000.000-00. */
export function maskCpf(cpf) {
  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
}

/** Mesmo CPF com o último dígito verificador trocado (fica inválido). */
export function withWrongCheckDigit(cpf) {
  return cpf.slice(0, 10) + String((Number(cpf[10]) + 1) % 10);
}
