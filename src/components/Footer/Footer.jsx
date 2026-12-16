import { Link } from 'react-router-dom';
import './Footer.css';

const AUTHOR = 'Aline Volpatto';

function GitHubIcon() {
  // Marca do GitHub: traçado do ícone "mark-github" do Octicons.
  // Octicons — Copyright (c) GitHub, Inc. — MIT License — https://github.com/primer/octicons/blob/main/LICENSE
  return (
    <svg className="footer__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}

function PortfolioIcon() {
  // Pasta de portfólio desenhada em traço simples.
  return (
    <svg
      className="footer__icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M3 13h18" />
    </svg>
  );
}

const AUTHOR_LINKS = [
  { href: 'https://github.com/aline-volpatto', label: `GitHub de ${AUTHOR}`, Icon: GitHubIcon },
  {
    href: 'https://portfolio-aline-volpatto.netlify.app/',
    label: `Portfólio de ${AUTHOR}`,
    Icon: PortfolioIcon,
  },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__contact">Contato da associação em breve</p>
        <Link className="footer__privacy" to="/privacidade">
          Política de privacidade
        </Link>
        <div className="footer__credit">
          <p className="footer__author">Desenvolvido por {AUTHOR} © 2026</p>
          <ul className="footer__links">
            {AUTHOR_LINKS.map(({ href, label, Icon }) => (
              <li key={href}>
                <a className="footer__link" href={href} target="_blank" rel="noopener noreferrer">
                  <Icon />
                  <span className="sr-only">{label} (abre em nova aba)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
