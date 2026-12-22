import { telefone, telefones } from './telefones.js';

describe('telefone(...)', () => {
  it('guarda a data de verificação recebida, sem herdar a de outro telefone', () => {
    const a = telefone('serviços', 'https://exemplo.gov.br/', 'A', '190', '2026-12-07');
    const b = telefone('serviços', 'https://exemplo.gov.br/', 'B', '191', '2027-03-15');
    expect(a.verificadoEm).toBe('2026-12-07');
    expect(b.verificadoEm).toBe('2027-03-15');
  });

  it.each([undefined, null, ''])('recusa telefone sem data de verificação (%s)', (data) => {
    expect(() => telefone('serviços', 'https://exemplo.gov.br/', 'A', '190', data)).toThrow(/verificadoEm/);
  });
});

describe('datas da lista de telefones', () => {
  it('preservam a data já verificada (07/12/2026) em todos os telefones existentes', () => {
    expect(telefones).toHaveLength(16);
    for (const t of telefones) expect(t.verificadoEm).toBe('2026-12-07');
  });
});
