import {
  AREAS_INTERESSE,
  ASSUNTOS,
  PRIORIDADES,
  cadastroSchema,
  facaParteSchema,
  loginSchema,
  ocorrenciaSchema,
  petSchema,
  presencaSchema,
} from './schemas.js';
import { MB } from './files.js';
import { maskCpf, syntheticCpf, withWrongCheckDigit } from '../../test/cpf.js';

// CPF sintético (dígitos verificadores calculados no teste), não pertence a ninguém.
const CPF = syntheticCpf('123456789');

const photo = (name = 'foto.jpg', type = 'image/jpeg', size = MB) => ({ name, type, size });
const pdf = { name: 'conta-de-luz.pdf', type: 'application/pdf', size: MB };

/** Mensagens por campo (primeiro nível do caminho), como o formulário vai mostrar. */
function errorsOf(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return {};
  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] ?? '_form';
    errors[field] ??= issue.message;
  }
  return errors;
}

describe('loginSchema', () => {
  it('aceita e-mail e senha preenchidos', () => {
    const result = loginSchema.safeParse({ email: ' morador@exemplo.com ', senha: 'qualquer' });
    expect(result.success).toBe(true);
    expect(result.data.email).toBe('morador@exemplo.com');
  });

  it('pede e-mail e senha quando vazios ou ausentes', () => {
    expect(errorsOf(loginSchema, { email: '', senha: '' })).toEqual({
      email: 'Preencha o e-mail.',
      senha: 'Preencha a senha.',
    });
    expect(Object.keys(errorsOf(loginSchema, {}))).toEqual(['email', 'senha']);
  });

  it('rejeita e-mail em formato inválido', () => {
    expect(errorsOf(loginSchema, { email: 'morador@', senha: 'x' }).email).toMatch(/e-mail válido/);
  });
});

describe('cadastroSchema (D12)', () => {
  const valido = {
    nome: 'Maria da Silva',
    email: 'maria@exemplo.com',
    telefone: '(48) 99999-0000',
    cpf: maskCpf(CPF),
    senha: 'Bosque@2026',
    comprovante: [pdf],
    voluntario: true,
    aceitePolitica: true,
  };

  it('aceita um cadastro completo e normaliza telefone e CPF para dígitos', () => {
    const result = cadastroSchema.safeParse(valido);
    expect(result.success).toBe(true);
    expect(result.data.telefone).toBe('48999990000');
    expect(result.data.cpf).toBe(CPF);
    expect(result.data.voluntario).toBe(true);
  });

  it('"quero ser voluntário" é opcional e vale falso por padrão', () => {
    const { voluntario: _omitido, ...semVoluntario } = valido;
    expect(cadastroSchema.parse(semVoluntario).voluntario).toBe(false);
  });

  it('aponta cada campo vazio com mensagem própria', () => {
    const errors = errorsOf(cadastroSchema, {});
    expect(errors).toMatchObject({
      nome: 'Preencha o nome.',
      email: 'Preencha o e-mail.',
      telefone: 'Preencha o telefone.',
      cpf: 'Preencha o CPF.',
      senha: 'Crie uma senha.',
    });
    expect(errors.comprovante).toMatch(/^Anexe o comprovante/);
  });

  it('rejeita CPF com dígitos errados e telefone sem DDD', () => {
    const errors = errorsOf(cadastroSchema, { ...valido, cpf: withWrongCheckDigit(CPF), telefone: '99999-0000' });
    expect(errors.cpf).toBe('CPF inválido. Confira os números digitados.');
    expect(errors.telefone).toMatch(/DDD/);
  });

  it('explica a regra da senha quando ela é fraca', () => {
    for (const senha of ['Cur!a1', 'somenteletras', '1234567890', `Aa!${'x'.repeat(14)}`]) {
      expect(errorsOf(cadastroSchema, { ...valido, senha }).senha).toMatch(/pelo menos 8|Faltou na senha|no máximo 16/);
    }
  });

  it('rejeita nome com números e comprovante em formato não aceito', () => {
    const errors = errorsOf(cadastroSchema, {
      ...valido,
      nome: 'Maria 2',
      comprovante: [{ name: 'comprovante.docx', type: 'application/msword', size: MB }],
    });
    expect(errors.nome).toMatch(/apenas letras/);
    expect(errors.comprovante).toMatch(/JPEG, PNG, WebP ou PDF/);
  });
});

describe('ocorrenciaSchema', () => {
  const valida = {
    assunto: 'infraestrutura-vias',
    prioridade: 'alta',
    endereco: 'Rua de exemplo, 100',
    referencia: 'perto da praça',
    relato: 'Buraco grande no meio da rua, difícil de ver à noite.',
    fotos: [photo()],
  };

  it('tem os 5 assuntos e as 4 prioridades do escopo', () => {
    expect(ASSUNTOS.map((a) => a.label)).toEqual([
      'Infraestrutura e vias',
      'Segurança e vigilância',
      'Limpeza e meio ambiente',
      'Animais e convivência',
      'Outro',
    ]);
    expect(PRIORIDADES.map((p) => p.label)).toEqual(['Baixa', 'Média', 'Alta', 'Urgente']);
  });

  it('aceita uma ocorrência válida, com referência e fotos opcionais', () => {
    expect(ocorrenciaSchema.safeParse(valida).success).toBe(true);
    const { referencia: _r, fotos: _f, ...minima } = valida;
    const result = ocorrenciaSchema.safeParse(minima);
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ referencia: '', fotos: [] });
  });

  it('exige assunto e prioridade da lista', () => {
    const errors = errorsOf(ocorrenciaSchema, { ...valida, assunto: '', prioridade: 'altissima' });
    expect(errors.assunto).toBe('Selecione o assunto da ocorrência.');
    expect(errors.prioridade).toMatch(/^Selecione a prioridade/);
  });

  it('exige endereço e relato com tamanho mínimo', () => {
    const errors = errorsOf(ocorrenciaSchema, { ...valida, endereco: '   ', relato: 'curto' });
    expect(errors.endereco).toBe('Preencha o endereço da ocorrência.');
    expect(errors.relato).toBe('O relato precisa ter pelo menos 10 caracteres.');
  });

  it('limita as fotos a 3', () => {
    const errors = errorsOf(ocorrenciaSchema, { ...valida, fotos: [photo(), photo(), photo(), photo()] });
    expect(errors.fotos).toMatch(/no máximo 3 fotos/);
  });
});

describe('petSchema (H8)', () => {
  const perdido = {
    situacao: 'perdido',
    especie: 'cachorro',
    descricao: 'Cachorro caramelo de porte médio, coleira azul.',
    local: 'perto da lagoa',
    fotos: [photo('pet.webp', 'image/webp')],
  };

  it('aceita pet perdido com local', () => {
    expect(petSchema.safeParse(perdido).success).toBe(true);
  });

  it('exige o local quando o pet está perdido', () => {
    expect(errorsOf(petSchema, { ...perdido, local: '' }).local).toMatch(/onde o pet foi visto/);
  });

  it('mostra a falta do local junto com os outros erros', () => {
    const errors = errorsOf(petSchema, { ...perdido, descricao: '', local: '' });
    expect(Object.keys(errors).sort()).toEqual(['descricao', 'local']);
  });

  it('não exige nem guarda o local quando o pet é para adoção', () => {
    const result = petSchema.safeParse({ ...perdido, situacao: 'adocao', local: 'qualquer lugar' });
    expect(result.success).toBe(true);
    expect(result.data.local).toBe('');
  });

  it('aponta situação, espécie e descrição inválidas', () => {
    const errors = errorsOf(petSchema, { situacao: 'sumido', especie: '', descricao: '' });
    expect(errors.situacao).toMatch(/perdido ou para adoção/);
    expect(errors.especie).toBe('Selecione a espécie do pet.');
    expect(errors.descricao).toBe('Preencha a descrição do pet.');
  });
});

describe('facaParteSchema (H9)', () => {
  it('aceita áreas, dias e turnos marcados', () => {
    const result = facaParteSchema.safeParse({
      areas: [AREAS_INTERESSE[0].value, 'outro'],
      dias: ['fins-de-semana'],
      turnos: ['manha', 'noite'],
    });
    expect(result.success).toBe(true);
  });

  it('exige ao menos uma opção em cada grupo', () => {
    expect(errorsOf(facaParteSchema, { areas: [], dias: [], turnos: [] })).toEqual({
      areas: 'Marque pelo menos uma área de interesse.',
      dias: 'Marque pelo menos um dia disponível.',
      turnos: 'Marque pelo menos um turno disponível.',
    });
  });

  it('rejeita opções repetidas', () => {
    expect(
      errorsOf(facaParteSchema, { areas: ['eventos', 'eventos'], dias: ['dias-uteis'], turnos: ['tarde'] }).areas,
    ).toBe('Marque pelo menos uma área de interesse.');
  });

  it('rejeita mais itens do que opções existentes', () => {
    const turnos = ['manha', 'tarde', 'noite', 'manha'];
    expect(errorsOf(facaParteSchema, { areas: ['outro'], dias: ['dias-uteis'], turnos }).turnos).toBeDefined();
  });

  it('rejeita opção fora da lista', () => {
    expect(errorsOf(facaParteSchema, { areas: ['hackear'], dias: ['dias-uteis'], turnos: ['tarde'] }).areas).toBe(
      'Marque pelo menos uma área de interesse.',
    );
  });
});

describe('presencaSchema (AB-053)', () => {
  // Nomes genéricos: não são de ninguém.
  const lista = (total) => Array.from({ length: total }, (_, i) => `Pessoa ${i + 1}`);
  const presenca = (total, extra) => ({ pessoas: String(total), nomes: lista(total).join('\n'), ...extra });

  it.each([
    ['1', 1],
    ['20', 20],
    [' 4 ', 4],
  ])('aceita "%s" pessoas, sem observação, e devolve um número', (pessoas, total) => {
    const nomes = lista(total);
    expect(presencaSchema.parse({ pessoas, nomes: nomes.join('\n') })).toEqual({
      pessoas: total,
      nomes,
      observacao: '',
    });
  });

  it.each(['', '   ', undefined, '0', '21', '-1', '2,5', '2.0', '1e1', 'duas', '999999999999999999999'])(
    'recusa "%s" pessoas, apontando o campo',
    (pessoas) => {
      expect(Object.keys(errorsOf(presencaSchema, { pessoas, nomes: 'Pessoa Um' }))).toEqual(['pessoas']);
    },
  );

  it('aceita observação de até 500 caracteres e recusa a partir de 501', () => {
    expect(errorsOf(presencaSchema, presenca(2, { observacao: 'a'.repeat(500) }))).toEqual({});
    expect(errorsOf(presencaSchema, presenca(2, { observacao: 'a'.repeat(501) }))).toEqual({
      observacao: 'A observação pode ter no máximo 500 caracteres.',
    });
  });

  it('não leva dados do morador adiante', () => {
    const dados = presenca(2, { nome: 'x', email: 'x', telefone: 'x' });
    expect(presencaSchema.parse(dados)).toEqual({ pessoas: 2, nomes: lista(2), observacao: '' });
  });

  it('conta só as linhas com texto, em qualquer quebra de linha', () => {
    const dados = { pessoas: '2', nomes: '\r\n  Pessoa Um  \r\n\r\n   \nPessoa Dois\n' };
    expect(presencaSchema.parse(dados).nomes).toEqual(['Pessoa Um', 'Pessoa Dois']);
  });

  it.each([undefined, '', '  \n \n'])('exige os nomes (%j)', (nomes) => {
    expect(errorsOf(presencaSchema, { pessoas: '1', nomes })).toEqual({
      nomes: 'Escreva o nome de todas as pessoas que irão, um por linha.',
    });
  });

  it.each([
    ['2', 'Pessoa Um', 'Você informou 2 pessoas e escreveu 1 nome.'],
    ['1', 'Pessoa Um\nPessoa Dois', 'Você informou 1 pessoa e escreveu 2 nomes.'],
  ])('recusa quantidade de nomes diferente (%s pessoas)', (pessoas, nomes, inicio) => {
    expect(errorsOf(presencaSchema, { pessoas, nomes }).nomes).toBe(
      `${inicio} Escreva um nome por linha, um para cada pessoa.`,
    );
  });

  it('aceita nomes de 2 a 100 caracteres e aponta o nome fora do limite', () => {
    const nomes = (segundo) => ({ pessoas: '2', nomes: `Pessoa Um\n${segundo}` });
    const mensagem = 'O 2º nome precisa ter de 2 a 100 caracteres.';

    expect(errorsOf(presencaSchema, nomes('ab'))).toEqual({});
    expect(errorsOf(presencaSchema, nomes('a'.repeat(100)))).toEqual({});
    expect(errorsOf(presencaSchema, nomes('a'))).toEqual({ nomes: mensagem });
    expect(errorsOf(presencaSchema, nomes('a'.repeat(101)))).toEqual({ nomes: mensagem });
  });

  it('mostra a diferença de quantidade junto com o erro de outro campo', () => {
    const dados = { pessoas: '3', nomes: 'Pessoa Um', observacao: 'a'.repeat(501) };
    expect(Object.keys(errorsOf(presencaSchema, dados)).sort()).toEqual(['nomes', 'observacao']);
  });
});
