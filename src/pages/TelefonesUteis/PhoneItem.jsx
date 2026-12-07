import { formatDate, formatNumber, sourceName, telHref } from './format.js';

export default function PhoneItem({ servico, numero, fonte, verificadoEm }) {
  const number = formatNumber(numero);

  return (
    <li className="phone-item">
      <div className="phone-item__number">
        <span className="phone-item__type">{servico}</span>
        <span className="phone-item__digits">{number}</span>
      </div>
      <a
        className="phone-item__call"
        href={telHref(numero)}
        aria-label={`Ligar para ${servico}: ${number}`}
      >
        Ligar
      </a>
      <p className="phone-item__source">
        Fonte:{' '}
        <a href={fonte} rel="noopener noreferrer">
          {sourceName(fonte)}
        </a>
        . Verificado em <time dateTime={verificadoEm}>{formatDate(verificadoEm)}</time>.
      </p>
    </li>
  );
}
