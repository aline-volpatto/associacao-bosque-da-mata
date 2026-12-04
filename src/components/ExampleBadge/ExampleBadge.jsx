import './ExampleBadge.css';

/**
 * Selo que marca conteúdo fictício (eventos, fotos, parceiros, pets de exemplo)
 * ou texto provisório. O significado está no texto, não só na cor.
 *
 * @param {object} props
 * @param {string} [props.label='Exemplo'] Texto do selo, ex.: "Texto provisório".
 * @param {string} [props.className] Classe extra para posicionar o selo no contexto.
 */
export default function ExampleBadge({ label = 'Exemplo', className }) {
  const classes = className ? `example-badge ${className}` : 'example-badge';
  return <span className={classes}>{label}</span>;
}
