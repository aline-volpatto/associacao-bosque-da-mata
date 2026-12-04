import { Link, NavLink } from 'react-router-dom';
import { BrandLogo } from '../BrandLogo/BrandLogo.jsx';
import ThemeToggle from '../ThemeToggle/ThemeToggle.jsx';
import './Header.css';

const HOME_LINK_LABEL = 'Parque Residencial Bosque da Mata, Associação de Moradores: página inicial';

// Cabeçalho do desenho (Tela 1): menu à esquerda, logo ao centro, "Área do morador" e tema à direita.
// Mesmo logo do Serviços do Bosque, com "Associação de Moradores" no lugar de "Lista de produtos e serviços".
export default function Header() {
  return (
    <header className="header">
      <div className="header__bar">
        {/* Menu: AB-011 */}
        <div className="header__menu" />
        <div className="header__actions">
          <NavLink className="header__member-link" to="/area-do-morador">
            Área do morador
          </NavLink>
          <ThemeToggle />
        </div>
      </div>
      {/* aria-label: os textos do logo ficam em <span>s separados, sem espaço entre eles;
          o nome acessível repete o texto visível (WCAG 2.5.3) e diz para onde o link leva. */}
      <Link className="header__brand" to="/" aria-label={HOME_LINK_LABEL}>
        <BrandLogo />
        <span className="header__tagline">Associação de Moradores</span>
      </Link>
    </header>
  );
}
