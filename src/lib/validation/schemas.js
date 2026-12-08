import { z } from 'zod';
import {
  choiceField,
  cpfField,
  emailField,
  loginPasswordField,
  multiChoiceField,
  nameField,
  newPasswordField,
  optionalCheckbox,
  optionalText,
  phoneField,
  requiredText,
} from './rules.js';
import { comprovanteField, photosField } from './files.js';

/**
 * Esquemas dos formulários da Entrega 1. As listas de opções `{ value, label }`
 * são exportadas para os componentes montarem os campos com os mesmos valores
 * que a validação aceita.
 */

/** Assuntos de ocorrência (CLAUDE.md, Entrega 1). */
export const ASSUNTOS = [
  { value: 'infraestrutura-vias', label: 'Infraestrutura e vias' },
  { value: 'seguranca-vigilancia', label: 'Segurança e vigilância' },
  { value: 'limpeza-meio-ambiente', label: 'Limpeza e meio ambiente' },
  { value: 'animais-convivencia', label: 'Animais e convivência' },
  { value: 'outro', label: 'Outro' },
];

export const PRIORIDADES = [
  { value: 'baixa', label: 'Baixa' },
  { value: 'media', label: 'Média' },
  { value: 'alta', label: 'Alta' },
  { value: 'urgente', label: 'Urgente' },
];

/** Situação do pet (H8). */
export const SITUACOES_PET = [
  { value: 'perdido', label: 'Perdido' },
  { value: 'adocao', label: 'Para adoção' },
];

export const ESPECIES_PET = [
  { value: 'cachorro', label: 'Cachorro' },
  { value: 'gato', label: 'Gato' },
  { value: 'outro', label: 'Outro' },
];

/** Áreas de interesse do voluntário (H9). Opções provisórias, a confirmar com a responsável. */
export const AREAS_INTERESSE = [
  { value: 'eventos', label: 'Eventos do bairro' },
  { value: 'meio-ambiente', label: 'Meio ambiente e limpeza' },
  { value: 'seguranca', label: 'Segurança e vigilância' },
  { value: 'comunicacao', label: 'Comunicação' },
  { value: 'animais', label: 'Animais' },
  { value: 'outro', label: 'Outro' },
];

/** Disponibilidade do voluntário (H9): dias e turnos. */
export const DIAS_DISPONIVEIS = [
  { value: 'dias-uteis', label: 'Dias úteis' },
  { value: 'fins-de-semana', label: 'Fins de semana' },
];

export const TURNOS_DISPONIVEIS = [
  { value: 'manha', label: 'Manhã' },
  { value: 'tarde', label: 'Tarde' },
  { value: 'noite', label: 'Noite' },
];

/** Login (Tela 2, D6): e-mail e senha. */
export const loginSchema = z.object({
  email: emailField,
  senha: loginPasswordField,
});

/** Cadastro de moradores (D12). */
export const cadastroSchema = z.object({
  nome: nameField,
  email: emailField,
  telefone: phoneField,
  cpf: cpfField,
  senha: newPasswordField,
  comprovante: comprovanteField,
  voluntario: optionalCheckbox,
});

/** Ocorrências (CLAUDE.md, Entrega 1; fotos conforme D7). */
export const ocorrenciaSchema = z.object({
  assunto: choiceField(ASSUNTOS, 'Selecione o assunto da ocorrência.'),
  prioridade: choiceField(PRIORIDADES, 'Selecione a prioridade: baixa, média, alta ou urgente.'),
  endereco: requiredText('o endereço da ocorrência', { min: 5, max: 200 }),
  referencia: optionalText('a referência', { max: 200 }),
  relato: requiredText('o relato', { min: 10, max: 2000 }),
  fotos: photosField,
});

/** Registrar pet (H8): o local só é pedido (e guardado) quando o pet está perdido. */
export const petSchema = z
  .object({
    situacao: choiceField(SITUACOES_PET, 'Selecione a situação: perdido ou para adoção.'),
    especie: choiceField(ESPECIES_PET, 'Selecione a espécie do pet.'),
    descricao: requiredText('a descrição do pet', { min: 10, max: 1000 }),
    local: optionalText('o local onde foi visto', { max: 200 }),
    fotos: photosField,
  })
  .refine((pet) => pet.situacao !== 'perdido' || pet.local !== '', {
    path: ['local'],
    message: 'Informe onde o pet foi visto pela última vez (ex.: perto da lagoa), sem o endereço exato.',
    // Roda mesmo com outros campos inválidos, para todos os erros aparecerem no mesmo envio.
    when: ({ value }) => typeof value === 'object' && value !== null,
  })
  .transform((pet) => (pet.situacao === 'perdido' ? pet : { ...pet, local: '' }));

/** Faça parte (H9): áreas de interesse e disponibilidade, sem dados de identificação. */
export const facaParteSchema = z.object({
  areas: multiChoiceField(AREAS_INTERESSE, 'Marque pelo menos uma área de interesse.'),
  dias: multiChoiceField(DIAS_DISPONIVEIS, 'Marque pelo menos um dia disponível.'),
  turnos: multiChoiceField(TURNOS_DISPONIVEIS, 'Marque pelo menos um turno disponível.'),
});

/** Limites da confirmação de presença (decisão da responsável, AB-053). */
export const PESSOAS_MIN = 1;
export const PESSOAS_MAX = 20;
export const OBSERVACAO_MAX = 500;

const PESSOAS_HINT = `Digite um número inteiro de pessoas, de ${PESSOAS_MIN} a ${PESSOAS_MAX}.`;

/**
 * Confirmar presença em um evento (AB-053). Os dados do morador não entram: ficam
 * desabilitados até haver login.
 */
export const presencaSchema = z.object({
  pessoas: z
    .string({ error: 'Preencha o número de pessoas.' })
    .trim()
    .min(1, 'Preencha o número de pessoas.')
    .regex(/^\d+$/, { error: PESSOAS_HINT, abort: true })
    .transform(Number)
    .refine((total) => total >= PESSOAS_MIN && total <= PESSOAS_MAX, PESSOAS_HINT),
  observacao: optionalText('a observação', { max: OBSERVACAO_MAX }),
});
