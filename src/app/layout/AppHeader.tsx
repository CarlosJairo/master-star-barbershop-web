import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/useAuth";
import { MESSAGES } from "@/shared/constants/messages";
import { ROLES } from "@/shared/constants/roles";
import { ROUTES } from "@/shared/constants/routes";
import { hasRole } from "@/shared/lib/auth";
import { IconLogout, IconMenu, IconUser, IconX } from "@/shared/ui";

export function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  if (!user) return null;

  function closeMenu(): void {
    setMenuOpen(false);
  }

  async function handleLogout(): Promise<void> {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      void navigate(ROUTES.LOGIN, { replace: true });
    }
  }

  const navItems: { to: string; label: string; end: boolean }[] = [
    { to: ROUTES.CLIENT.HOME, label: MESSAGES.NAV.HOME, end: true },
    { to: ROUTES.CLIENT.BARBERSHOPS, label: MESSAGES.NAV.BARBERSHOPS, end: false },
    { to: ROUTES.CLIENT.APPOINTMENTS, label: MESSAGES.NAV.APPOINTMENTS, end: false },
  ];

  if (hasRole(user, ROLES.ADMIN)) {
    navItems.push({ to: ROUTES.ADMIN.HOME, label: MESSAGES.NAV.ADMIN, end: true });
  }
  if (hasRole(user, ROLES.EMPLOYEE)) {
    navItems.push({ to: ROUTES.EMPLOYEE.HOME, label: MESSAGES.NAV.EMPLOYEE, end: true });
  }

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <NavLink to={ROUTES.CLIENT.HOME} className="app-header__brand" onClick={closeMenu}>
          <img src="/logo.png" alt={MESSAGES.APP_TITLE} className="app-header__logo" />
          <span className="app-header__name">{MESSAGES.APP_TITLE}</span>
        </NavLink>

        <button
          type="button"
          className="app-header__toggle"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label="Abrir menú de navegación"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <IconX size={22} /> : <IconMenu size={22} />}
        </button>

        <nav
          id="main-nav"
          className={["app-header__nav", menuOpen ? "app-header__nav--open" : ""]
            .filter(Boolean)
            .join(" ")}
          aria-label="Navegación principal"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMenu}
              className={({ isActive }) =>
                ["app-header__link", isActive ? "app-header__link--active" : ""]
                  .filter(Boolean)
                  .join(" ")
              }
            >
              {item.label}
            </NavLink>
          ))}

          <div className="app-header__user">
            <NavLink to={ROUTES.CLIENT.PROFILE} className="app-header__profile" onClick={closeMenu}>
              <IconUser size={18} />
              <span className="app-header__username">{user.name}</span>
            </NavLink>
            <button
              type="button"
              className="app-header__logout"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
            >
              <IconLogout size={18} />
              <span>{MESSAGES.AUTH.LOGOUT_BUTTON}</span>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
