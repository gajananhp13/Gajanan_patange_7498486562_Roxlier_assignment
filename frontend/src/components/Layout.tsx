import { KeyRound, LogOut, Shield, Star, Store, UserRound } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Star size={20} />
          </div>
          <div>
            <strong>Store Ratings</strong>
            <span>{user?.role.replace("_", " ")}</span>
          </div>
        </div>

        <nav className="nav">
          {user?.role === "ADMIN" ? (
            <NavLink to="/admin">
              <Shield size={18} />
              Admin
            </NavLink>
          ) : null}
          {user?.role === "NORMAL" ? (
            <NavLink to="/stores">
              <Store size={18} />
              Stores
            </NavLink>
          ) : null}
          {user?.role === "OWNER" ? (
            <NavLink to="/owner">
              <UserRound size={18} />
              Owner
            </NavLink>
          ) : null}
          <NavLink to="/password">
            <KeyRound size={18} />
            Password
          </NavLink>
        </nav>

        <button className="ghost-button logout" type="button" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <span className="eyebrow">Signed in as</span>
            <h1>{user?.name}</h1>
          </div>
          <span className="pill">{user?.email}</span>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
