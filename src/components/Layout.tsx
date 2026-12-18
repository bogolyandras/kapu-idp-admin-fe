import { NavLink, Outlet } from "react-router";
import { useAuth } from "../auth/AuthProvider";

export function Layout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="topbar">
        <strong>Kapu IdP admin</strong>
        <nav>
          <NavLink to="/" end>Users</NavLink>
          <NavLink to="/resources">Resources</NavLink>
        </nav>
        <span className="spacer" />
        <span className="muted">{user?.profile.preferred_username ?? user?.profile.sub}</span>
        <button onClick={() => void logout()}>Sign out</button>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
