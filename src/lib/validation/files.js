import { z } from 'zod';

/**
 * Validação de anexos só por nome, tipo e tamanho (H5): o conteúdo nunca é lido
 * (sem FileReader) e nada sai do navegador. Na Entrega 2 o servidor precisa
 * conferir o conteúdo real de cada arquivo.
 */

export const MB = 1024 * 1024;

const IMAGE_TYPES = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
};

/** Fotos (D7): JPEG, PNG ou WebP; até 5 MB cada; no máximo 3. */
export const PHOTO_RULES = {
  types: IMAGE_TYPES,
  maxSize: 5 * MB,
  maxFiles: 3,
  required: false,
  label: 'foto',
  typesText: 'JPEG, PNG ou WebP',
};

/** Comprovante de residência (D6, H5): 1 arquivo JPEG, PNG, WebP ou PDF, até 5 MB. */
export const COMPROVANTE_RULES = {
  types: { ...IMAGE_TYPES, 'application/pdf': ['pdf'] },
  maxSize: 5 * MB,
  maxFiles: 1,
  required: true,
  label: 'comprovante',
  typesText: 'JPEG, PNG, WebP ou PDF',
};

/** Valor do atributo `accept` do `<input type="file">` para as regras dadas. */
export function acceptAttribute(rules) {
  const mimes = Object.keys(rules.types);
  const extensions = Object.values(rules.types).flat().map((ext) => `.${ext}`);
  return [...mimes, ...extensions].join(',');
}

/** Normaliza o valor do campo (FileList, array, arquivo único ou vazio) para array. */
export function toFileArray(value) {
  if (value === null || value === undefined || value === '') return [];
  if (Array.isArray(value)) return value;
  if (typeof value.length === 'number' && typeof value !== 'string') return Array.from(value);
  return [value];
}

function extensionOf(name) {
  const match = /\.([^.]+)$/.exec(String(name ?? ''));
  return match ? match[1].toLowerCase() : '';
}

export const FILE_NAME_MAX = 60;

/** Nome do arquivo para mensagens: no máximo 60 caracteres, seguidos de "…" se cortado. */
export function shortName(name) {
  const chars = Array.from(String(name));
  return chars.length > FILE_NAME_MAX ? `${chars.slice(0, FILE_NAME_MAX).join('')}…` : chars.join('');
}

function formatSize(bytes) {
  return `${Math.round(bytes / MB)} MB`;
}

/**
 * Problemas de um único arquivo: tipo MIME e extensão precisam estar na lista
 * e combinar entre si; o tamanho não pode passar do limite nem ser zero.
 */
export function fileProblems(file, rules) {
  const isFileLike =
    file && typeof file === 'object' && typeof file.name === 'string' && typeof file.size === 'number';
  if (!isFileLike) return ['Arquivo inválido. Escolha o arquivo novamente.'];

  const problems = [];
  const name = shortName(file.name);
  const extensions = rules.types[file.type];
  if (!extensions || !extensions.includes(extensionOf(file.name))) {
    problems.push(`O arquivo "${name}" não é aceito. Envie ${rules.typesText}.`);
  }
  if (file.size === 0) {
    problems.push(`O arquivo "${name}" está vazio. Escolha outro arquivo.`);
  } else if (file.size > rules.maxSize) {
    problems.push(`O arquivo "${name}" passa de ${formatSize(rules.maxSize)}. Escolha um arquivo menor.`);
  }
  return problems;
}

/**
 * Campo de arquivos com as regras dadas. Saída: array de arquivos.
 * Os erros de cada arquivo ficam no caminho do campo (o formulário mostra um por vez).
 */
export function filesField(rules) {
  const plural = rules.maxFiles === 1 ? rules.label : `${rules.label}s`;
  return z.preprocess(
    toFileArray,
    z.array(z.any()).superRefine((files, ctx) => {
      if (rules.required && files.length === 0) {
        ctx.addIssue({ code: 'custom', message: `Anexe o ${rules.label} (${rules.typesText}, até ${formatSize(rules.maxSize)}).` });
        return;
      }
      if (files.length > rules.maxFiles) {
        ctx.addIssue({
          code: 'custom',
          message:
            rules.maxFiles === 1
              ? `Anexe apenas 1 ${rules.label}.`
              : `Anexe no máximo ${rules.maxFiles} ${plural}. Você escolheu ${files.length}.`,
        });
      }
      files.forEach((file) => {
        fileProblems(file, rules).forEach((message) => ctx.addIssue({ code: 'custom', message }));
      });
    }),
  );
}

export const photosField = filesField(PHOTO_RULES);
export const comprovanteField = filesField(COMPROVANTE_RULES);
