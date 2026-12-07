import {
  COMPROVANTE_RULES,
  MB,
  PHOTO_RULES,
  acceptAttribute,
  comprovanteField,
  fileProblems,
  photosField,
  shortName,
  toFileArray,
} from './files.js';

const fake = (name, type, size = MB) => ({ name, type, size });
const messagesOf = (schema, value) => schema.safeParse(value).error?.issues.map((issue) => issue.message) ?? [];

describe('toFileArray', () => {
  it('converte FileList, arquivo único e vazio em array', () => {
    const real = new File(['conteúdo'], 'foto.png', { type: 'image/png' });
    const input = document.createElement('input');
    input.type = 'file';
    const list = { 0: real, length: 1, item: () => real };
    expect(toFileArray(list)).toEqual([real]);
    expect(toFileArray(real)).toEqual([real]);
    expect(toFileArray(input.files ?? null)).toEqual([]);
    expect(toFileArray(undefined)).toEqual([]);
    expect(toFileArray('')).toEqual([]);
  });
});

describe('fileProblems', () => {
  it('aceita arquivo com tipo e extensão combinando (inclusive em maiúsculas)', () => {
    expect(fileProblems(fake('foto.JPG', 'image/jpeg'), PHOTO_RULES)).toEqual([]);
    expect(fileProblems(fake('foto.jpeg', 'image/jpeg'), PHOTO_RULES)).toEqual([]);
    expect(fileProblems(fake('foto.webp', 'image/webp'), PHOTO_RULES)).toEqual([]);
  });

  it('funciona com File de verdade, lendo só nome, tipo e tamanho', () => {
    const real = new File(['x'], 'foto.png', { type: 'image/png' });
    expect(fileProblems(real, PHOTO_RULES)).toEqual([]);
  });

  it('rejeita tipo MIME fora da lista', () => {
    expect(fileProblems(fake('foto.gif', 'image/gif'), PHOTO_RULES)[0]).toBe(
      'O arquivo "foto.gif" não é aceito. Envie JPEG, PNG ou WebP.',
    );
  });

  it('rejeita extensão que não combina com o tipo (ex.: executável disfarçado)', () => {
    expect(fileProblems(fake('foto.exe', 'image/jpeg'), PHOTO_RULES)).toHaveLength(1);
    expect(fileProblems(fake('foto.png', 'image/jpeg'), PHOTO_RULES)).toHaveLength(1);
    expect(fileProblems(fake('foto', 'image/jpeg'), PHOTO_RULES)).toHaveLength(1);
    expect(fileProblems(fake('foto.jpg', ''), PHOTO_RULES)).toHaveLength(1);
  });

  it('rejeita arquivo maior que 5 MB e arquivo vazio, aceitando exatamente 5 MB', () => {
    expect(fileProblems(fake('foto.jpg', 'image/jpeg', 5 * MB), PHOTO_RULES)).toEqual([]);
    expect(fileProblems(fake('foto.jpg', 'image/jpeg', 5 * MB + 1), PHOTO_RULES)).toEqual([
      'O arquivo "foto.jpg" passa de 5 MB. Escolha um arquivo menor.',
    ]);
    expect(fileProblems(fake('foto.jpg', 'image/jpeg', 0), PHOTO_RULES)[0]).toMatch(/está vazio/);
  });

  it('rejeita valor que não parece arquivo', () => {
    expect(fileProblems('foto.jpg', PHOTO_RULES)).toEqual(['Arquivo inválido. Escolha o arquivo novamente.']);
    expect(fileProblems(null, PHOTO_RULES)).toHaveLength(1);
  });
});

describe('shortName', () => {
  it('mantém nomes curtos e corta nomes longos em 60 caracteres com reticências', () => {
    expect(shortName('foto.jpg')).toBe('foto.jpg');
    const longo = `${'a'.repeat(100)}.jpg`;
    expect(shortName(longo)).toBe(`${'a'.repeat(60)}…`);
  });

  it('é usado nas mensagens de erro de arquivo', () => {
    const longo = `${'b'.repeat(80)}.gif`;
    const [message] = fileProblems(fake(longo, 'image/gif'), PHOTO_RULES);
    expect(message).toBe(`O arquivo "${'b'.repeat(60)}…" não é aceito. Envie JPEG, PNG ou WebP.`);
  });
});

describe('photosField (D7)', () => {
  it('é opcional e aceita até 3 fotos', () => {
    expect(photosField.parse(undefined)).toEqual([]);
    const tres = [fake('a.jpg', 'image/jpeg'), fake('b.png', 'image/png'), fake('c.webp', 'image/webp')];
    expect(photosField.parse(tres)).toEqual(tres);
  });

  it('rejeita mais de 3 fotos', () => {
    const quatro = Array.from({ length: 4 }, (_, i) => fake(`f${i}.jpg`, 'image/jpeg'));
    expect(messagesOf(photosField, quatro)).toEqual(['Anexe no máximo 3 fotos. Você escolheu 4.']);
  });

  it('não aceita PDF como foto', () => {
    expect(messagesOf(photosField, [fake('doc.pdf', 'application/pdf')])[0]).toMatch(/JPEG, PNG ou WebP/);
  });

  it('lista um problema por arquivo inválido', () => {
    const messages = messagesOf(photosField, [fake('a.gif', 'image/gif'), fake('b.jpg', 'image/jpeg', 6 * MB)]);
    expect(messages).toHaveLength(2);
    expect(messages[1]).toMatch(/"b.jpg" passa de 5 MB/);
  });
});

describe('comprovanteField (D6, H5)', () => {
  it('aceita 1 PDF ou 1 imagem', () => {
    expect(comprovanteField.safeParse([fake('conta.pdf', 'application/pdf')]).success).toBe(true);
    expect(comprovanteField.safeParse([fake('conta.png', 'image/png')]).success).toBe(true);
  });

  it('é obrigatório', () => {
    expect(messagesOf(comprovanteField, [])).toEqual(['Anexe o comprovante (JPEG, PNG, WebP ou PDF, até 5 MB).']);
  });

  it('aceita só 1 arquivo', () => {
    const dois = [fake('a.pdf', 'application/pdf'), fake('b.pdf', 'application/pdf')];
    expect(messagesOf(comprovanteField, dois)).toEqual(['Anexe apenas 1 comprovante.']);
  });

  it('rejeita formato e tamanho fora do limite', () => {
    expect(messagesOf(comprovanteField, [fake('conta.docx', 'application/msword')])[0]).toMatch(/não é aceito/);
    expect(messagesOf(comprovanteField, [fake('conta.pdf', 'application/pdf', 10 * MB)])[0]).toMatch(/5 MB/);
  });
});

describe('acceptAttribute', () => {
  it('lista tipos MIME e extensões para o seletor de arquivos', () => {
    expect(acceptAttribute(PHOTO_RULES)).toBe('image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp');
    expect(acceptAttribute(COMPROVANTE_RULES)).toContain('application/pdf');
    expect(acceptAttribute(COMPROVANTE_RULES)).toContain('.pdf');
  });
});
