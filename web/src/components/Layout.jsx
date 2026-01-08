import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useTenant } from "../tenant/useTenant";

function NavPill({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `navPill ${isActive ? "navPillActive" : ""}`}
    >
      {children}
    </NavLink>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { tenant } = useTenant();
  const loc = useLocation();

  // “Trocar senha” fica fora se for fluxo obrigatório
  const forceChange = loc.pathname === "/trocar-senha";

  return (
    <div className="pageWrap">
      <header className="topbar">
        <div className="container topbarInner">
          {/* ESQUERDA */}
          <div className="brand">
            <div className="brandLogo" title="SyncLar">
              <img
                src="/synclar-logo.png"
                alt="SyncLar"
                onError={(e) => {
                  // fallback se não existir arquivo no /public
                  e.currentTarget.style.display = "none";
                  e.currentTarget.parentElement.dataset.fallback = "SL";
                }}
              />
            </div>

            <div className="brandTitle">
              <strong>SyncLar</strong>
              <span>
                {tenant?.name || tenant?.slug || "Local"} • {user?.role || "USER"}
              </span>
            </div>
          </div>

          {/* MEIO */}
          <nav className="topNav">
            <NavPill to="/visitas">Visitas</NavPill>
            <NavPill to="/correspondencias">Correspondências</NavPill>
            <NavPill to="/moradores">Moradores</NavPill>
            <NavPill to="/residencias">Residências</NavPill>
            <NavPill to="/ocorrencias">Ocorrências</NavPill>
            <NavPill to="/funcionarios">Funcionários</NavPill>
            <NavPill to="/comunicados">Comunicados</NavPill>

            <div className="navDivider" />

            <NavPill to="/usuarios">Usuários</NavPill>
            <NavPill to="/trocar-senha">Trocar senha</NavPill>
          </nav>

          {/* DIREITA */}
          <div className="topRight">
            <div className="topUser">
              <span className="userChip">{user?.username || "admin"}</span>
              {!forceChange && (
                <button className="btn btnGhostTop" onClick={logout}>
                  Sair
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
