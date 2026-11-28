import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { BookOpen, LogOut, LayoutDashboard, GraduationCap } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { clearAuth } from "../features/store";
import api from "../services/api";

export default function Layout() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch {}
    dispatch(clearAuth());
    navigate("/");
  }
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <GraduationCap size={22} />
          </span>{" "}
          LearnHub
        </Link>
        <nav>
          <NavLink to="/courses">Explore</NavLink>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
        </nav>
        <div className="top-actions">
          {user ? (
            <>
              <span className="user-chip">
                {user.name} · {user.role}
              </span>
              <button className="icon-btn" onClick={logout} title="Logout">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link className="text-link" to="/login">
                Log in
              </Link>
              <Link className="btn btn-primary btn-small" to="/register">
                Get started
              </Link>
            </>
          )}
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <BookOpen size={16} /> LearnHub <span>Learning without limits.</span>
      </footer>
    </div>
  );
}
