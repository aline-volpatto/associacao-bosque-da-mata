import { formatPhone, isMobilePhone, toTelLink, toWhatsAppLink } from '../../lib/servicos/phone.js';
import { WHATSAPP_MESSAGE } from './whatsappMessage.js';

/**
 * Um telefone do profissional: número, "Ligar" e, se for celular e o cadastro permitir,
 * "WhatsApp".
 */
export default function PhoneContact({ phone, name, allowWhatsApp }) {
  const formatted = formatPhone(phone);
  const tel = toTelLink(phone);
  const whatsApp = allowWhatsApp ? toWhatsAppLink(phone, WHATSAPP_MESSAGE) : null;

  return (
    <li className="professional-card__phone">
      <span className="professional-card__number">
        <span className="professional-card__type">{isMobilePhone(phone) ? 'Celular' : 'Telefone fixo'}</span>
        <span className="professional-card__digits">{formatted}</span>
      </span>
      <span className="professional-card__actions">
        {whatsApp && (
          <a
            className="professional-card__action professional-card__action--whatsapp"
            href={whatsApp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp de ${name}, ${formatted} (abre em nova aba)`}
          >
            WhatsApp
          </a>
        )}
        {tel && (
          <a className="professional-card__action" href={tel} aria-label={`Ligar para ${name}, ${formatted}`}>
            Ligar
          </a>
        )}
      </span>
    </li>
  );
}
