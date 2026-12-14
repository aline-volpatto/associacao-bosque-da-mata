import { Link, NavLink } from 'react-router-dom';
import { BrandLogo } from '../BrandLogo/BrandLogo.jsx';
import MenuDrawer from '../MenuDrawer/MenuDrawer.jsx';
import ThemeToggle from '../ThemeToggle/ThemeToggle.jsx';
import './Header.css';

// Cabeçalho do desenho (Tela 1): menu à esquerda, logo ao centro, "Área do morador" e tema à direita.
// Mesmo logo do Serviços do Bosque; "Associação de Moradores" faz parte dele.
export default function Header() {
  return (
    <header className="header">
      <div className="header__bar">
        <div className="header__menu">
          <MenuDrawer />
        </div>
        <div className="header__actions">
          <NavLink className="header__member-link" to="/area-do-morador">
            Área do morador
          </NavLink>
          <ThemeToggle />
        </div>
      </div>
      {/* Sem aria-label: o nome vem do próprio texto do logo, então contém o que se vê na tela
          (WCAG 2.5.3, AB-058). O trecho só para leitores de tela diz para onde o link leva. */}
      <Link className="header__brand" to="/">
        <BrandLogo />
        <span className="sr-only">, página inicial</span>
      </Link>
    </header>
  );
}
