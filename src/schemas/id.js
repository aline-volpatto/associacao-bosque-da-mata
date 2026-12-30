// Identificador/slug seguro (vira pasta e URL): a regra única de lib/servicos/id.js em zod.
import { z } from 'zod';
import { ID_MAX_LENGTH, ID_PATTERN } from '../lib/servicos/id.js';

export const idSchema = z.string().max(ID_MAX_LENGTH).regex(ID_PATTERN);
