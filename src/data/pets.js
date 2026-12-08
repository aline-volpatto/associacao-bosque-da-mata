import caoAdocaoCorpo from '../assets/pets/cao-adocao-corpo.svg';
import caoAdocaoRosto from '../assets/pets/cao-adocao-rosto.svg';
import caoPerdidoCorpo from '../assets/pets/cao-perdido-corpo.svg';
import caoPerdidoRosto from '../assets/pets/cao-perdido-rosto.svg';
import gatoAdocaoCorpo from '../assets/pets/gato-adocao-corpo.svg';
import gatoAdocaoRosto from '../assets/pets/gato-adocao-rosto.svg';
import gatoPerdidoCorpo from '../assets/pets/gato-perdido-corpo.svg';
import gatoPerdidoRosto from '../assets/pets/gato-perdido-rosto.svg';

/**
 * Pets do Espaço Pet. Na Entrega 1, só exemplos fictícios com selo (AB-026).
 *
 * @typedef {object} Pet
 * @property {string} slug
 * @property {'perdido' | 'adocao'} situacao
 * @property {'cachorro' | 'gato' | 'outro'} especie  Valor de ESPECIES_PET (o rótulo vem de lá).
 * @property {string} descricao
 * @property {string} [local]   Onde foi visto pela última vez (só perdido).
 * @property {{ src: string, alt: string }[]} fotos  Ilustrações com texto alternativo.
 * @property {boolean} exemplo  true para conteúdo fictício.
 */

/** @type {Pet[]} */
export const pets = [
  {
    slug: 'cachorro-perdido-exemplo',
    situacao: 'perdido',
    especie: 'cachorro',
    descricao: 'Orelhas caídas e coleira verde.',
    local: 'Perto de uma praça (local fictício).',
    fotos: [
      { src: caoPerdidoRosto, alt: 'Ilustração de exemplo: rosto de um cachorro' },
      { src: caoPerdidoCorpo, alt: 'Ilustração de exemplo: um cachorro de corpo inteiro' },
    ],
    exemplo: true,
  },
  {
    slug: 'gato-perdido-exemplo',
    situacao: 'perdido',
    especie: 'gato',
    descricao: 'Orelhas pontudas, bigodes e coleira verde.',
    local: 'Perto de um mercado (local fictício).',
    fotos: [
      { src: gatoPerdidoRosto, alt: 'Ilustração de exemplo: rosto de um gato' },
      { src: gatoPerdidoCorpo, alt: 'Ilustração de exemplo: um gato de corpo inteiro' },
    ],
    exemplo: true,
  },
  {
    slug: 'cachorro-adocao-exemplo',
    situacao: 'adocao',
    especie: 'cachorro',
    descricao: 'Pelo claro e orelhas caídas.',
    fotos: [
      { src: caoAdocaoRosto, alt: 'Ilustração de exemplo: rosto de um cachorro' },
      { src: caoAdocaoCorpo, alt: 'Ilustração de exemplo: um cachorro de corpo inteiro' },
    ],
    exemplo: true,
  },
  {
    slug: 'gato-adocao-exemplo',
    situacao: 'adocao',
    especie: 'gato',
    descricao: 'Pelo claro, orelhas pontudas e bigodes.',
    fotos: [
      { src: gatoAdocaoRosto, alt: 'Ilustração de exemplo: rosto de um gato' },
      { src: gatoAdocaoCorpo, alt: 'Ilustração de exemplo: um gato de corpo inteiro' },
    ],
    exemplo: true,
  },
];
