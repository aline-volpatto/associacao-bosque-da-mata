// Cópia de brand/referencia/BrandLogo.jsx (logo do Serviços do Bosque): não alterar desenho,
// cores nem proporções. Adições: o import do CSS e a linha "Associação de Moradores", que a
// responsável pediu como parte do logo (AB-038) e os espaços entre os textos (AB-058): em um
// contêiner flex eles não aparecem na tela, mas o texto do logo passa a ter espaços para
// leitores de tela e para o axe.
import { useId } from 'react';
import './BrandLogo.css';

const BRANCHES = [
  'M50 96V4',
  'M50 86 4 48',
  'M50 86 96 48',
  'M31 4V70',
  'M69 4V70',
  'M31 40 4 16',
  'M69 40 96 16',
  'M50 56 31 40',
  'M50 56 69 40',
];

/** Ícone da árvore do Bosque da Mata, redesenhado em SVG (nítido em qualquer tamanho). */
export function TreeMark({ size = 88, className = '' }) {
  const gradientId = useId();
  return (
    <svg
      className={`tree-mark ${className}`}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a6d15a" />
          <stop offset="0.38" stopColor="#7fbb48" />
          <stop offset="0.39" stopColor="#5ea43f" />
          <stop offset="0.66" stopColor="#3f8a39" />
          <stop offset="0.67" stopColor="#2f7434" />
          <stop offset="0.82" stopColor="#25632f" />
          <stop offset="0.83" stopColor="#1d4f28" />
          <stop offset="1" stopColor="#1a4524" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="92" height="92" fill={`url(#${gradientId})`} />
      <g fill="none" stroke="var(--tree-mark-lines)" strokeWidth="6">
        {BRANCHES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** Logo completo: ícone + "Parque Residencial" + "Bosque da Mata" + "Associação de Moradores". */
export function BrandLogo() {
  return (
    <span className="brand">
      <TreeMark className="brand__mark" />
      <span className="brand__kicker">Parque Residencial</span>{' '}
      <span className="brand__name">
        Bosque <span className="brand__small">da</span> Mata
      </span>{' '}
      <span className="brand__association">Associação de Moradores</span>
    </span>
  );
}
