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
  afterEach(() => vi.useRealTimers());

  it('têm formato AAAA-MM-DD, são datas válidas e não estão no futuro', () => {
    vi.useFakeTimers({ now: new Date('2026-12-22T12:00:00Z') });
    const hoje = new Date().toISOString().slice(0, 10);
    expect(telefones.length).toBeGreaterThan(0);
    for (const { verificadoEm } of telefones) {
      expect(verificadoEm).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(`${verificadoEm}T00:00:00Z`).toISOString().slice(0, 10)).toBe(verificadoEm);
      expect(verificadoEm <= hoje).toBe(true);
    }
  });
});
