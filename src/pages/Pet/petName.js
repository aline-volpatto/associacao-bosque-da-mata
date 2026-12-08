import { ESPECIES_PET } from '../../lib/validation/schemas.js';

const SUFFIX = { perdido: 'perdido', adocao: 'para adoção' };

/** Nome da espécie na mesma lista do formulário de registro. */
export const especieLabel = (value) => ESPECIES_PET.find((option) => option.value === value)?.label ?? 'Pet';

/** Como o pet é chamado na página e no <title>, igual ao cartão da lista (ex.: "Gato para adoção"). */
export const petName = ({ especie, situacao }) => `${especieLabel(especie)} ${SUFFIX[situacao]}`;
