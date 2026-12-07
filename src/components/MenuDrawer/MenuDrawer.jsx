import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { menuItems } from '../../routes.js';
import './MenuDrawer.css';

const MenuIcon = () => (
  <svg className="menu__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const CloseIcon = () => (
  <svg className="menu__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

// Menu do desenho em painel lateral. O <dialog> modal nativo prende o foco e deixa o resto
// da página inerte.
export default function MenuDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const dialogRef = useRef(null);
  const panelId = useId();
  const titleId = useId();
  const { pathname } = useLocation();

  // Fecha e devolve o foco ao botão na hora. Numa troca de página, o Layout leva o foco
  // ao <h1> logo depois.
  const closeMenu = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    dialog.close();
    setIsOpen(false);
    buttonRef.current.focus();
  }, []);

  // Cobre a navegação que não vem de um clique no menu (ex.: botão Voltar).
  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  function openMenu() {
    dialogRef.current.showModal();
    setIsOpen(true);
  }

  function handleKeyDown(event) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    closeMenu();
  }

  // Com Ctrl, Cmd ou Shift o link abre em outra aba ou janela: o menu continua aberto.
  function handleItemClick(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    closeMenu();
  }

  // O <dialog> não tem preenchimento: um clique que o atinge diretamente foi no fundo escurecido.
  function handleClick(event) {
    if (event.target === dialogRef.current) closeMenu();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="menu__button"
        aria-label="Menu"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={openMenu}
      >
        <MenuIcon />
      </button>
      <dialog
        ref={dialogRef}
        id={panelId}
        className="menu__panel"
        aria-labelledby={titleId}
        onClose={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
        onClick={handleClick}
      >
        <div className="menu__content">
          <div className="menu__header">
            <h2 id={titleId} className="menu__title">
              Menu
            </h2>
            <button type="button" className="menu__button" aria-label="Fechar menu" onClick={closeMenu}>
              <CloseIcon />
            </button>
          </div>
          <nav aria-label="Menu principal">
            <ul className="menu__list">
              {menuItems.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      className="menu__link"
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleItemClick}
                    >
                      {item.label} <span className="menu__hint">(abre em nova aba)</span>
                    </a>
                  ) : (
                    // end: numa subpágina, o item da seção não é a "página atual".
                    <NavLink className="menu__link" to={item.to} end onClick={handleItemClick}>
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
