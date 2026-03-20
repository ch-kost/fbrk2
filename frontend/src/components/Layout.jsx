import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">Shop App</Link>
        <nav>
          {user && (
            <>
              <NavLink to="/dashboard">Кабинет</NavLink>
              <NavLink to="/products">Товары</NavLink>
              {user.role === 'admin' && <NavLink to="/users">Пользователи</NavLink>}
            </>
          )}
        </nav>
        <div className="topbar-right">
          {user ? (
            <>
              <span>{user.first_name} {user.last_name} ({user.role})</span>
              <button onClick={handleLogout}>Выйти</button>
            </>
          ) : (
            <>
              <Link to="/login">Вход</Link>
              <Link to="/register">Регистрация</Link>
            </>
          )}
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
