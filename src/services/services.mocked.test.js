// Lógica dos serviços com dados simulados (sem alterar os dados reais).
import { getEventos, getFeriados, getPet } from './index.js';

vi.mock('../data/eventos.js', () => ({
  eventos: [
    { slug: 'c', titulo: 'C', data: '2027-01-10', hora: '09:00', local: 'x', detalhes: [] },
    { slug: 'b', titulo: 'B', data: '2026-12-13', hora: '15:00', local: 'x', detalhes: [] },
    { slug: 'a', titulo: 'A', data: '2026-12-13', hora: '10:00', local: 'x', detalhes: [] },
  ],
}));
vi.mock('../data/feriados.js', () => ({
  feriados: [
    { data: '2027-01-01', nome: 'Ano-novo', esfera: 'nacional', fonte: 'https://exemplo.gov.br' },
    { data: '2026-12-25', nome: 'Natal', esfera: 'nacional', fonte: 'https://exemplo.gov.br' },
    { data: '2026-01-01', nome: 'Ano-novo', esfera: 'nacional', fonte: 'https://exemplo.gov.br' },
  ],
}));
vi.mock('../data/pets.js', () => ({
  pets: [{ slug: 'pet-exemplo', situacao: 'perdido', especie: 'cão', descricao: 'd', fotos: [], exemplo: true }],
}));

describe('serviços com dados simulados', () => {
  it('ordena eventos por data e hora', async () => {
    expect((await getEventos()).map((e) => e.slug)).toEqual(['a', 'b', 'c']);
  });

  it('filtra feriados pelo ano e ordena por data', async () => {
    expect((await getFeriados(2026)).map((f) => f.data)).toEqual(['2026-01-01', '2026-12-25']);
    expect((await getFeriados('2027')).map((f) => f.data)).toEqual(['2027-01-01']);
    expect(await getFeriados(2028)).toEqual([]);
  });

  it('encontra um pet pelo slug e devolve cópia', async () => {
    const pet = await getPet('pet-exemplo');
    expect(pet.especie).toBe('cão');
    pet.especie = 'alterado';
    expect((await getPet('pet-exemplo')).especie).toBe('cão');
  });
});
