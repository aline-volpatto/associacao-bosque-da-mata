import { applyPhoneMask, caretAfterDigit, formatPhoneMask } from './phone-mask.js';

describe('formatPhoneMask', () => {
  it.each([
    ['', ''],
    ['4', '(4'],
    ['48', '(48'],
    ['489', '(48) 9'],
    ['4899999', '(48) 9999-9'],
    ['4832650123', '(48) 3265-0123'],
    ['48999990000', '(48) 99999-0000'],
    ['489999900001234', '(48) 99999-0000'],
    ['(48) 99999-0000', '(48) 99999-0000'],
    ['48 99999.0000', '(48) 99999-0000'],
    ['+55 48 99999-0000', '(48) 99999-0000'],
    ['+55 (48) 3265-0123', '(48) 3265-0123'],
    ['abc', ''],
    [undefined, ''],
  ])('formata %j como %j', (input, expected) => {
    expect(formatPhoneMask(input)).toBe(expected);
  });
});

describe('caretAfterDigit', () => {
  it('acha a posição depois do enésimo dígito', () => {
    expect(caretAfterDigit('(48) 99999-0000', 0)).toBe(0);
    expect(caretAfterDigit('(48) 99999-0000', 2)).toBe(5);
    expect(caretAfterDigit('(48) 99999-0000', 3)).toBe(6);
    expect(caretAfterDigit('(48) 99999-0000', 99)).toBe(15);
  });
});

describe('applyPhoneMask', () => {
  it('mascara ao digitar no fim', () => {
    expect(applyPhoneMask('(48) 99', 7, '(48) 9')).toEqual({ value: '(48) 99', caret: 7 });
  });

  it('mantém o cursor ao inserir no meio', () => {
    const result = applyPhoneMask('(418) 99999-0000', 3, '(48) 99999-0000');
    expect(result.value).toBe('(41) 89999-9000');
    expect(result.caret).toBe(5);
  });

  it('mantém o cursor ao apagar um dígito no meio', () => {
    // apagou um 9 de "(48) 99999-0000" com o cursor depois do segundo 9
    const result = applyPhoneMask('(48) 9999-0000', 6, '(48) 99999-0000');
    expect(result.value).toBe('(48) 9999-0000');
    expect(result.caret).toBe(6);
  });

  it('Backspace sobre um símbolo apaga o dígito anterior', () => {
    // o espaço de "(48) 9" foi apagado, com o cursor onde ele estava
    const result = applyPhoneMask('(48)9', 4, '(48) 9');
    expect(result.value).toBe('(49');
    expect(result.caret).toBe(2);
  });

  it('aceita colar com e sem pontuação', () => {
    expect(applyPhoneMask('48999990000', 11, '').value).toBe('(48) 99999-0000');
    expect(applyPhoneMask('+55 (48) 99999-0000', 19, '').value).toBe('(48) 99999-0000');
  });

  it('esvaziar o campo devolve vazio', () => {
    expect(applyPhoneMask('', 0, '(4')).toEqual({ value: '', caret: 0 });
  });
});
